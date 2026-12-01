# Campus Vision AI — User Guide

**Open the public demo:** [lively-piroshki-af18e7.netlify.app](https://lively-piroshki-af18e7.netlify.app/)

This is a browser proof of concept. The camera feeds, campus map, people tracks, match scores, and incidents are sample data. The controls demonstrate an operator workflow; they do not connect to real campus cameras or identify real people.

## On a phone

1. Open the link above in your mobile browser. The page is one long dashboard, so scroll to move between sections.
2. Use the navigation rail at the left to jump to Overview, Cameras, Tracks, Response, Events, Questions, or Architecture. On a narrow screen, the rail may show icons; tap one to jump to that section.
3. If a table is wider than the screen, swipe sideways over the table to see its remaining columns.

## What the sections do

### Overview and campus map

The summary cards show sample counts for feeds, anonymous tracks, incidents, and network health. The map panel is an illustrative schematic with simulated demo markers; it is not geo-positioned and does not show verified camera locations. Choose **Open in Google Maps** to view Andhra University North Campus in Google Maps. Tap a schematic demo marker to open and highlight its sample feed in the camera list. **Export snapshot** downloads the current demo state as a JSON file.

### Resilience scenario

Try **Run resilience scenario** to play through a quality drop, a short signal gap, and recovery. Feed health and track continuity are displayed separately. You can also try **Apply 480p fallback**, **Simulate 3-second gap**, and **Restore CAM-07** one at a time. Choose **Reset demo** to restore the starting sample state.

### Camera network

The list shows sample camera names, status, quality, and connection type. Choose **View all** to expand the camera list. The optional **Use laptop cam** control asks for browser camera permission and displays a live preview on this device; it does not upload or analyze the video. Choose **Stop camera** when finished.

### Track review

Each row represents an anonymous, short-lived sample track. Scores below the 0.72 review threshold are left unlinked until an operator decides. For a candidate marked **Needs review**, choose **Confirm link** or **Keep separate**. The decision is recorded in the event timeline. These sample scores are not computed from video.

### Video AI lab

The Video AI lab processes a short video upload through the separate Python API. Start it from the repo root with `uvicorn api.main:app --host 127.0.0.1 --port 8000` after installing `requirements.txt`. Leave the API URL at `http://127.0.0.1:8000` for a local run. Select **ByteTrack** for clip-local person tracks or **BoT-SORT + ReID** for appearance-assisted matching. The first inference downloads model files automatically. Uploaded clips are processed on the API machine and temporary upload files are removed after processing. Track IDs are only meaningful inside that clip.

### Response queue

Use **Acknowledge** when an operator has taken notice of an incident, or **Resolve** when it is closed. The status and action are added to the event history.

### Event timeline

Choose the filter button to cycle through **All events**, **Camera health**, **Track events**, and **Safety events**. Choose **View event history** to expand older entries. Some event details and evidence references can be tapped to jump to the related camera, track, or incident.

### Ask Campus Vision

Tap a suggested question or type a question and choose the arrow. Answers use only the demo records and provide evidence links when a matching record exists. If the records do not support an answer, the demo returns a no-match response.

Try:

- “Where was T-204 last seen?”
- “Show cameras needing attention”
- “Which matches need review?”
- “What is the help point status?”

### Architecture

This section sketches the intended flow: camera/feed status → quality and continuity → anonymous track association → events and evidence-backed questions. RTSP/ONVIF cameras and live vision inference are not connected in this browser demo.

## Resetting the demo

The dashboard state is kept in the current browser page. Reloading the page starts a fresh demo session. Use **Reset demo** to restore the scenario controls without reloading.

## What this demo does not do

- It does not ingest real RTSP/ONVIF video feeds. The Video AI lab can run inference only when a separate API is started and configured.
- It does not create face templates, identify people, or look up identities.
- The match scores and incidents are deterministic sample records, not live analytics.
- The laptop camera button is for a local preview only; it is not sent to the inference API.

**Publishing note:** the public Netlify link currently serves the last published build. The newer in-page mobile tour and navigation refinements were prepared locally but were not published after you asked me to stop.
