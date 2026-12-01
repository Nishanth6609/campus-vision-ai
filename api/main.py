"""Local video inference API for the Campus Vision AI proof of concept."""

from __future__ import annotations

import os
import tempfile
from collections import defaultdict
from pathlib import Path
from typing import Any

import cv2
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

APP_DIR = Path(__file__).resolve().parent
load_dotenv(APP_DIR.parent / ".env")
MODEL_NAME = os.getenv("YOLO_MODEL", "yolo26n.pt")
MAX_UPLOAD_BYTES = int(os.getenv("MAX_UPLOAD_MB", "200")) * 1024 * 1024
MAX_FRAMES = int(os.getenv("MAX_VIDEO_FRAMES", "1800"))
ALLOWED_EXTENSIONS = {".mp4", ".mov", ".avi", ".mkv", ".webm", ".m4v"}

app = FastAPI(title="Campus Vision AI Inference API", version="0.1.0")
origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "*").split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

model: YOLO | None = None


def get_model() -> YOLO:
    global model
    if model is None:
        model = YOLO(os.getenv("YOLO_MODEL", MODEL_NAME))
    return model


@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ready",
        "model": MODEL_NAME,
        "tracker": "ByteTrack",
        "model_loaded": model is not None,
    }


@app.post("/api/analyze")
def analyze_video(
    file: UploadFile = File(...),
    tracker: str = Form("bytetrack"),
) -> dict[str, Any]:
    """Detect and track people in an uploaded clip; IDs are limited to this clip."""
    suffix = Path(file.filename or "").suffix.lower()
    if suffix not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Upload an MP4, MOV, AVI, MKV, WEBM, or M4V video.")
    tracker_configs = {
        "bytetrack": "bytetrack.yaml",
        "botsort-reid": str(APP_DIR / "botsort_reid.yaml"),
    }
    if tracker not in tracker_configs:
        raise HTTPException(status_code=400, detail="Choose ByteTrack or BoT-SORT with ReID.")

    temp_path: Path | None = None
    capture: cv2.VideoCapture | None = None
    try:
        with tempfile.NamedTemporaryFile(prefix="campus-vision-", suffix=suffix, delete=False) as temp_file:
            temp_path = Path(temp_file.name)
            total_bytes = 0
            while chunk := file.file.read(1024 * 1024):
                total_bytes += len(chunk)
                if total_bytes > MAX_UPLOAD_BYTES:
                    raise HTTPException(status_code=413, detail=f"Video exceeds the {MAX_UPLOAD_BYTES // (1024 * 1024)} MB upload limit.")
                temp_file.write(chunk)

        capture = cv2.VideoCapture(str(temp_path))
        if not capture.isOpened():
            capture.release()
            raise HTTPException(status_code=422, detail="OpenCV could not read this video file.")

        fps = capture.get(cv2.CAP_PROP_FPS) or 0.0
        frame_count = int(capture.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
        if frame_count > MAX_FRAMES:
            capture.release()
            raise HTTPException(status_code=413, detail=f"Video has {frame_count} frames; the limit is {MAX_FRAMES}.")

        tracker_model = get_model()
        # A fresh tracker state prevents IDs from carrying over to another upload.
        if tracker_model.predictor is not None:
            tracker_model.predictor.trackers = None
        tracks: dict[int, dict[str, Any]] = defaultdict(lambda: {"frames_seen": 0, "confidence_sum": 0.0, "last_frame": 0})
        previews: list[dict[str, Any]] = []
        processed_frames = 0

        while True:
            ok, frame = capture.read()
            if not ok:
                break
            processed_frames += 1
            if processed_frames > MAX_FRAMES:
                raise HTTPException(status_code=413, detail=f"Video exceeds the {MAX_FRAMES}-frame processing limit.")
            results = tracker_model.track(
                frame,
                persist=True,
                tracker=tracker_configs[tracker],
                classes=[0],
                verbose=False,
            )
            boxes = results[0].boxes
            if boxes is None or boxes.id is None:
                continue

            ids = boxes.id.int().cpu().tolist()
            coords = boxes.xyxy.cpu().tolist()
            confidences = boxes.conf.cpu().tolist()
            for track_id, xyxy, confidence in zip(ids, coords, confidences):
                record = tracks[track_id]
                record["frames_seen"] += 1
                record["confidence_sum"] += float(confidence)
                record["last_frame"] = processed_frames
                if len(previews) < 250:
                    previews.append({
                        "track_id": track_id,
                        "frame": processed_frames,
                        "time_seconds": round(processed_frames / fps, 2) if fps > 0 else None,
                        "confidence": round(float(confidence), 3),
                        "box_xyxy": [round(float(value), 1) for value in xyxy],
                    })

        capture.release()
        track_results = [
            {
                "track_id": track_id,
                "frames_seen": record["frames_seen"],
                "average_confidence": round(record["confidence_sum"] / record["frames_seen"], 3),
                "last_frame": record["last_frame"],
            }
            for track_id, record in sorted(tracks.items())
        ]
        return {
            "filename": Path(file.filename or "video").name,
            "model": MODEL_NAME,
            "tracker": "BoT-SORT + YOLO26 ReID" if tracker == "botsort-reid" else "ByteTrack",
            "class_filter": "person",
            "video_fps": round(fps, 2),
            "frames_processed": processed_frames,
            "unique_clip_tracks": len(track_results),
            "tracks": track_results,
            "detections_preview": previews,
            "privacy_note": "Track IDs are temporary and apply only to this uploaded clip. No face recognition or identity lookup is performed.",
        }
    finally:
        if capture is not None:
            capture.release()
        if temp_path is not None:
            temp_path.unlink(missing_ok=True)
        file.file.close()
