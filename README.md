# Campus Vision AI — Campus Operations Intelligence

**Hackathon proof of concept** for the Campus Vision: AI theme. This local browser demo brings camera health, resilient track continuity, operator review, campus events, and evidence-backed questions into one workflow.

**Hackathon milestones from the event poster:** registration deadline 1 December 2026 at 9:00 PM; PoC submission deadline 3 December 2026 at 9:00 PM; grand finale 6 December 2026 at ā-hub, Andhra University.

## Run the demo

Serve this folder from localhost, for example with `python -m http.server 8000`, then open `http://localhost:8000`. It uses plain HTML, CSS, and JavaScript with no package installation or backend setup.

## Demo walkthrough

1. **Resilience:** use **Run resilience scenario**. CAM-07's degraded profile is verified, a three-second gap is introduced, and T-204 continuity is restored when the sample feed returns. Watch health and confidence update separately. Use **Restore CAM-07** to return the feed to 1080p, or **Reset demo** to restart.
2. **Legacy and mixed cameras:** expand **Camera network** to inspect twelve sample feeds and their RTSP/ONVIF adapter labels. Select a map marker or evidence reference to jump to its camera record.
3. **Tracking and re-identification:** review the weighted sample score for each anonymous track. The local heuristic weights appearance 40%, motion 25%, camera topology 20%, and time window 15%. Scores below 0.72 stay unlinked; an operator can confirm or keep a candidate separate. Each choice is added to the event timeline.
4. **Campus operations:** acknowledge or resolve a help-point or camera-health incident in the response queue. The operator action and resulting status are recorded in the local event history. The restricted-zone sample is available to inspect in the timeline.
5. **Grounded queries:** ask where T-204 was last seen, which matches need review, the state of CAM-07, or the help-point status. Answers cite camera, event, track, or incident records. Unsupported questions return a no-match response.
6. **Export:** choose **Export snapshot** to download the current simulated camera, track, incident, and event state as JSON.

## What this PoC implements

- A stateful camera-health simulator with twelve mixed adapter records and controls for degraded resolution, a three-second signal gap, recovery, and reset.
- A deterministic, explainable association heuristic over **sample feature values** with a configurable-style 0.72 review threshold and human decision actions.
- An incident queue for help-point and camera-health events, including acknowledge, resolve, and audit-timeline actions.
- Event filtering, expandable history, map-to-camera navigation, grounded local query responses, evidence navigation, and current-state export.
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
        ├── Campus map ── camera status + sample track path
        └── Grounded query service ── retrieve local records → answer → evidence references
```

**Implementation boundary:** the controls operate on deterministic sample data in `app.js`. The weighted match scores demonstrate explainable workflow behavior; they are not generated from video. The optional **Use laptop cam** button displays a local browser preview only. It does not upload video, run detection, read RTSP/ONVIF feeds, or identify people. Production use would need approved feeds, a validated vision model, authentication and role controls, retention enforcement, and evaluation on a consented annotated dataset.

## Responsible-use guardrails

- Use anonymous, short-lived track IDs; no facial templates or identity lookup.
- Keep cross-camera association scoped to an approved operational purpose and zone.
- Expose match confidence and source records; keep below-threshold candidates unlinked until human review.
- Log operator decisions and evaluate false-match rates across camera types and conditions before any real deployment.
- Set access, retention, and local policy before connecting production cameras.

## Suggested judging pitch

“Campus Vision AI shows how a campus operator can handle mixed and degraded feeds in one workflow. A short camera gap does not silently become a false identity claim: health is shown separately from track confidence, weak cross-camera matches remain unlinked for review, and each answer points to the event or camera record that supports it. This PoC makes the operator flow tangible while keeping the production camera and vision-model integration points explicit.”
