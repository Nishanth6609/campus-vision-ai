# Campus Vision AI — Campus Operations Intelligence

**Hackathon proof of concept** for the Campus Vision: AI theme. This local browser demo brings camera health, resilient track continuity, operator review, campus events, and evidence-backed questions into one workflow.

**Hackathon milestones from the event poster:** registration deadline 1 December 2026 at 9:00 PM; PoC submission deadline 3 December 2026 at 9:00 PM; grand finale 6 December 2026 at ā-hub, Andhra University.

## Run the demo

Serve this folder from localhost, for example with `python -m http.server 5500`, then open `http://localhost:5500`. The sample-data dashboard works without packages. To use the live video AI lab, start the optional Python inference API below on port 8000.

## Install and run the video AI API

Use Python 3.10 or 3.11 in a virtual environment. From the repository root:

```powershell
py -3.11 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn api.main:app --host 127.0.0.1 --port 8000
```

Open the dashboard and go to **Video AI lab**. The default API URL is `http://127.0.0.1:8000`. Select a short MP4/MOV/AVI/MKV/WEBM/M4V clip, choose a tracker, then analyze it. The first ByteTrack analysis downloads `yolo26n.pt` automatically; the ReID option also downloads `yolo26n-reid.onnx` automatically. No model weight files need to be committed to the repo.

- **YOLO26n + ByteTrack:** fast person detection and within-clip tracking. ByteTrack does not use appearance embeddings.
- **YOLO26n + BoT-SORT with ReID:** enables the YOLO26n appearance encoder for appearance-assisted matches. This uses more compute and can still make incorrect matches; it is clip-local in this demo.
- **OpenCV:** reads uploaded video frames; `opencv-python-headless` is included in `requirements.txt` for server use.
- **FastAPI / Uvicorn:** upload API and local server. Uploads are capped at 200 MB and 1,800 frames by default.

For GPU acceleration, install a PyTorch build that matches your CUDA hardware from the [official PyTorch selector](https://pytorch.org/get-started/locally/) before installing the other requirements. CPU inference works but can be slower.

The static Netlify website cannot run this Python/PyTorch API itself. Deploy the API separately on a Python-capable host, then set **Inference API URL** in Video AI lab to that service's HTTPS URL. Configure `CORS_ORIGINS` in `.env` to allow the Netlify site. Do not expose an unauthenticated inference API publicly; add access control and rate limits before hosting it for general use.

## Demo walkthrough

Start with **Run the PoC walkthrough** on the dashboard. It launches the resilience scenario; then inspect **See event evidence**, the anonymous track review, response queue, and evidence-backed query. This is the shortest judge-facing path through the prototype.

1. **Resilience:** use **Run resilience scenario**. CAM-07's sample degraded profile is exercised, a three-second gap is introduced, and T-204 continuity is restored in the deterministic demo state. Watch health and confidence update separately. Use **Restore CAM-07** to return the sample feed to 1080p, or **Reset demo** to restart.
2. **Legacy and mixed cameras:** expand **Camera network** to inspect twelve sample feeds and their RTSP/ONVIF adapter labels. Select a map marker or evidence reference to jump to its camera record.
3. **Tracking and re-identification:** review the weighted sample score for each anonymous track. The local heuristic weights appearance 40%, motion 25%, camera topology 20%, and time window 15%. Scores below 0.72 stay unlinked; an operator can confirm or keep a candidate separate. Each choice is added to the event timeline.
4. **Campus operations:** acknowledge or resolve a help-point or camera-health incident in the response queue. The operator action and resulting status are recorded in the local event history. The restricted-zone sample is available to inspect in the timeline.
5. **Grounded queries:** ask where T-204 was last seen, which matches need review, the state of CAM-07, or the help-point status. Answers cite camera, event, track, or incident records. Unsupported questions return a no-match response.
6. **Export:** choose **Export snapshot** to download the current simulated camera, track, incident, and event state as JSON.

## What this PoC implements

- A stateful camera-health simulator with twelve mixed adapter records and controls for degraded resolution, a three-second signal gap, recovery, and reset.
- A deterministic, explainable association heuristic over **sample feature values** with a configurable-style 0.72 review threshold and human decision actions.
- An incident queue for help-point and camera-health events, including acknowledge, resolve, and audit-timeline actions.
- Event filtering, expandable history, map-to-sample-feed navigation, grounded local query responses, evidence navigation, and current-state export. The map is an illustrative schematic; its Google Maps link opens Andhra University North Campus as a geographic reference, and its feed markers are not verified CCTV locations.
- Anonymous ephemeral tokens in the demo; no face templates, identity lookup, or decision about a real person.

## Architecture

```text
RTSP / ONVIF feeds (production integration point; not connected in this browser PoC)
        │
        ▼
Ingest adapters ── timestamps, health, image-quality signals
        │
        ▼
Resilience layer ── adaptive profile, short-gap buffer, confidence separate from health
        │
        ▼
Detection and association ── anonymous tokens, time window, topology, review threshold
        │
        ├── Event and incident store ── operator queue + timeline
        ├── North Campus location reference ── Google Maps link + illustrative demo-zone schematic
        └── Grounded query service ── retrieve local records → answer → evidence references
```

**Implementation boundary:** the controls operate on deterministic sample data in `app.js`. The weighted match scores demonstrate explainable workflow behavior; they are not generated from video. The optional **Use laptop cam** button displays a local browser preview only. The separate Video AI lab sends a selected clip to the configured API for inference. It does not connect to RTSP/ONVIF feeds or identify people. Production use would need approved feeds, authentication and role controls, retention enforcement, and evaluation on a consented annotated dataset.

## Responsible-use guardrails

- Use anonymous, short-lived track IDs; no facial templates or identity lookup.
- Keep cross-camera association scoped to an approved operational purpose and zone.
- Expose match confidence and source records; keep below-threshold candidates unlinked until human review.
- Log operator decisions and evaluate false-match rates across camera types and conditions before any real deployment.
- Set access, retention, and local policy before connecting production cameras.

## Suggested judging pitch

“Campus Vision AI shows how a campus operator can handle mixed and degraded feeds in one workflow. A short camera gap does not silently become a false identity claim: health is shown separately from track confidence, weak cross-camera matches remain unlinked for review, and each answer points to the event or camera record that supports it. This PoC makes the operator flow tangible while keeping the production camera and vision-model integration points explicit.”
