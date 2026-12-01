# Campus Vision AI

Vehicle tracking for a campus: a static site (Netlify) plus a FastAPI YOLO + ByteTrack service (Render).

## Layout

- `Campus-Vision-AI-Merged/site/` — static site. The VehicleTrace page with the permanent API key is in `site/vehicletrace/`.
- `Campus-Vision-AI-Merged/api/` — the Python inference API.
- `Campus-Vision-AI-Merged/render.yaml` — Render Blueprint for the free API service.

## Deploy

1. Render: New + > Blueprint > this repo, blueprint file `Campus-Vision-AI-Merged/render.yaml`.
2. Put the Render service URL into `Campus-Vision-AI-Merged/site/vehicletrace/config.js` (`apiUrl`).
3. Publish `Campus-Vision-AI-Merged/site/` to Netlify.

The shared key is already set in `config.js` and in `render.yaml` (`API_ACCESS_TOKEN`), so every device connects with no setup.
