const cameraSeed = [
  { id: 'CAM-01', name: 'Library North', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb1', type: 'RTSP' },
  { id: 'CAM-02', name: 'Library South', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb4', type: 'ONVIF' },
  { id: 'CAM-03', name: 'Quad South', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb1', type: 'RTSP' },
  { id: 'CAM-04', name: 'Student Hub North', quality: '720p', state: 'Online', cls: 'online-state', thumb: 'thumb4', type: 'ONVIF' },
  { id: 'CAM-05', name: 'Student Hub West', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb2', type: 'RTSP' },
  { id: 'CAM-06', name: 'Library East', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb1', type: 'ONVIF' },
  { id: 'CAM-07', name: 'Student Hub East', quality: '480p', state: 'Degraded', cls: 'degraded-state', thumb: 'thumb2', type: 'Legacy RTSP' },
  { id: 'CAM-08', name: 'Science Hall West', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb4', type: 'RTSP' },
  { id: 'CAM-09', name: 'Science Hall East', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb4', type: 'ONVIF' },
  { id: 'CAM-10', name: 'Dining Hall', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb3', type: 'RTSP' },
  { id: 'CAM-11', name: 'East Gate', quality: 'No signal', state: 'Offline', cls: 'offline-state', thumb: 'thumb3', type: 'Legacy RTSP' },
  { id: 'CAM-12', name: 'Loading Dock', quality: '1080p', state: 'Online', cls: 'online-state', thumb: 'thumb1', type: 'ONVIF' }
];

const eventSeed = [
  { id: 'EV-106', icon: '↗', color: 'amber-symbol', title: 'Camera quality dropped', detail: 'Student Hub East · 480p fallback engaged', time: '10:42', priority: 'high', type: 'camera', cameraId: 'CAM-07' },
  { id: 'EV-105', icon: '⌁', color: 'blue-symbol', title: 'Track matched across cameras', detail: 'T-204 · Library North → Student Hub East · 0.87 confidence', time: '10:38', priority: 'low', type: 'track', trackId: 'T-204', cameraId: 'CAM-07' },
  { id: 'EV-104', icon: '✓', color: 'green-symbol', title: 'Restricted zone cleared', detail: 'Loading dock · No action needed', time: '10:31', priority: 'low', type: 'safety', cameraId: 'CAM-12' },
  { id: 'EV-103', icon: '!', color: 'red-symbol', title: 'Help point activated', detail: 'East Gate · Campus response notified', time: '10:24', priority: 'med', type: 'safety', incidentId: 'INC-01', cameraId: 'CAM-11' },
  { id: 'EV-102', icon: '⌁', color: 'blue-symbol', title: 'Track continuity restored', detail: 'T-204 · Reacquired at Student Hub East', time: '10:22', priority: 'low', type: 'track', trackId: 'T-204', cameraId: 'CAM-07' },
  { id: 'EV-101', icon: '↗', color: 'amber-symbol', title: 'Camera signal interrupted', detail: 'East Gate · Last healthy frame 10:19', time: '10:19', priority: 'med', type: 'camera', cameraId: 'CAM-11' }
];

const trackSeed = [
  { id: 'T-204', route: 'Library North → Student Hub East', features: { appearance: 0.86, motion: 0.90, topology: 0.90, temporal: 0.80 }, confidence: 0.87, lastSeen: '10:38', cameraId: 'CAM-07', status: 'Linked', rationale: '4 min window · adjacent camera zones' },
  { id: 'T-208', route: 'Science Hall West → Student Hub North', features: { appearance: 0.56, motion: 0.59, topology: 0.70, temporal: 0.66 }, confidence: 0.61, lastSeen: '10:35', cameraId: 'CAM-04', status: 'Needs review', rationale: 'Below 0.72 threshold · kept unlinked' },
  { id: 'T-219', route: 'Quad South → Library North', features: { appearance: 0.80, motion: 0.74, topology: 0.82, temporal: 0.78 }, confidence: 0.79, lastSeen: '10:14', cameraId: 'CAM-01', status: 'Linked', rationale: 'Compatible time and camera topology' }
];

const incidentSeed = [
  { id: 'INC-01', type: 'help', title: 'Help point activated', location: 'East Gate', time: '10:24', priority: 'High', status: 'Open', detail: 'Campus response notified · associated camera CAM-11 is offline.' },
  { id: 'INC-02', type: 'camera', title: 'Camera quality degraded', location: 'Student Hub East · CAM-07', time: '10:42', priority: 'Medium', status: 'Open', detail: 'Adaptive fallback is active at 480p; analytic confidence is shown separately.' },
  { id: 'INC-03', type: 'camera', title: 'Camera signal interrupted', location: 'East Gate · CAM-11', time: '10:19', priority: 'Medium', status: 'Open', detail: 'Last healthy frame recorded at 10:19.' }
];

const state = {
  cameras: clone(cameraSeed),
  events: clone(eventSeed),
  tracks: clone(trackSeed),
  incidents: clone(incidentSeed),
  filter: 'All events',
  camerasExpanded: false,
  eventsExpanded: false,
  simulationStep: 0,
  eventNumber: 106,
  simulationMinute: 42,
  scenarioRun: 0,
  gapRun: 0,
  localCameraStream: null
};

const cameraList = document.querySelector('#cameraList');
const eventList = document.querySelector('#eventsList');
const evidenceBox = document.querySelector('#evidence');
const answer = document.querySelector('#answerText');

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function scoreAssociation(features) {
  return Math.round((features.appearance * 0.40 + features.motion * 0.25 + features.topology * 0.20 + features.temporal * 0.15) * 100) / 100;
}
trackSeed.forEach(track => { track.confidence = scoreAssociation(track.features); });
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
}
function byCamera(id) { return state.cameras.find(camera => camera.id === id); }
function nextTime() {
  state.simulationMinute += 1;
  const hour = 10 + Math.floor(state.simulationMinute / 60);
  const minute = state.simulationMinute % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}
function recordEvent({ title, detail, type, cameraId, trackId, priority = 'low', icon = '·', color = 'green-symbol', incidentId }) {
  state.eventNumber += 1;
  const event = {
    id: `EV-${state.eventNumber}`, title, detail, type, cameraId, trackId, priority, icon, color, incidentId,
    time: nextTime()
  };
  state.events.unshift(event);
  renderEvents();
  return event;
}
function setCameraState(id, stateName, quality) {
  const camera = byCamera(id);
  if (!camera) return;
  camera.state = stateName;
  camera.quality = quality;
  camera.cls = stateName === 'Online' ? 'online-state' : stateName === 'Degraded' ? 'degraded-state' : 'offline-state';
  renderCameras();
  renderMetrics();
}

function renderCameras() {
  const shown = state.camerasExpanded ? state.cameras : state.cameras.slice(0, 4);
  cameraList.innerHTML = shown.map(camera => `
    <button class="camera-row camera-row-button" type="button" data-camera="${camera.id}" id="row-${camera.id}" aria-label="Open ${escapeHtml(camera.name)}, ${escapeHtml(camera.state)}, ${escapeHtml(camera.quality)}">
      <span class="camera-thumb ${camera.thumb}"><i>▣</i></span>
      <span class="camera-info"><b>${escapeHtml(camera.name)}</b><small>${camera.id} <span>·</span> ${escapeHtml(camera.quality)} <span>·</span> ${escapeHtml(camera.type)}</small></span>
      <span class="camera-state ${camera.cls}"><i></i>${escapeHtml(camera.state)}</span>
    </button>`).join('');
  document.querySelector('#allCameras').innerHTML = state.camerasExpanded ? 'Show less <span>↑</span>' : 'View all <span>→</span>';
  document.querySelector('#allCameras').setAttribute('aria-expanded', String(state.camerasExpanded));
}

function visibleEvents() {
  if (state.filter === 'All events') return state.events;
  const type = state.filter === 'Camera health' ? 'camera' : state.filter === 'Track events' ? 'track' : 'safety';
  return state.events.filter(event => event.type === type);
}
function renderEvents() {
  const filtered = visibleEvents();
  const shown = state.eventsExpanded ? filtered : filtered.slice(0, 4);
  eventList.innerHTML = shown.map(event => `
    <article class="event-row" id="${event.id}" data-event="${event.id}">
      <span class="event-symbol ${event.color}">${event.icon}</span>
      <span class="event-content"><b>${escapeHtml(event.title)}</b><small>${escapeHtml(event.detail)}</small></span>
      <span class="event-time">${event.time} <i class="priority ${event.priority}"></i></span>
    </article>`).join('');
  document.querySelector('.event-count').textContent = shown.length;
  document.querySelector('#filterBtn span').textContent = state.filter;
  document.querySelector('#filterBtn').setAttribute('aria-label', `Event filter: ${state.filter}. Select to change.`);
  const eventNavCount = document.querySelector('.nav-item[href="#events"] .nav-count');
  if (eventNavCount) eventNavCount.textContent = state.events.length;
  const historyButton = document.querySelector('#loadEvents');
  historyButton.hidden = filtered.length <= 4;
  historyButton.innerHTML = state.eventsExpanded ? 'Show recent events <span>↑</span>' : `View ${filtered.length - 4} older events <span>→</span>`;
}

function renderTracks() {
  const tbody = document.querySelector('#trackList');
  tbody.innerHTML = state.tracks.map(track => {
    const needsReview = track.status === 'Needs review';
    const statusClass = needsReview ? 'review-needed' : track.status === 'Kept separate' ? 'separate-status' : 'linked-status';
    const actions = needsReview
      ? `<button class="mini-action" data-track-action="confirm" data-track-id="${track.id}">Confirm link</button><button class="mini-action quiet" data-track-action="separate" data-track-id="${track.id}">Keep separate</button>`
      : `<span class="track-decision ${statusClass}">${escapeHtml(track.status)}</span>`;
    const featureSummary = track.features ? ` · appearance ${Math.round(track.features.appearance * 100)} / motion ${Math.round(track.features.motion * 100)} / zone ${Math.round(track.features.topology * 100)} / time ${Math.round(track.features.temporal * 100)}` : '';
    return `<tr><td><b>${track.id}</b><small>Anonymous token</small></td><td>${escapeHtml(track.route)}<small>Last seen ${track.lastSeen} · ${track.cameraId}</small></td><td><b class="confidence ${needsReview ? 'confidence-low' : ''}">${Math.round(track.confidence * 100)}%</b><small>${escapeHtml(track.rationale)}${escapeHtml(featureSummary)}</small></td><td><div class="track-actions">${actions}</div></td></tr>`;
  }).join('');
  const reviewCount = state.tracks.filter(track => track.status === 'Needs review').length;
  document.querySelector('#reviewMetric').textContent = reviewCount ? `${reviewCount} needs review` : 'All matches reviewed';
}

function renderIncidents() {
  const list = document.querySelector('#responseList');
  const openIncidents = state.incidents.filter(incident => incident.status !== 'Resolved');
  list.innerHTML = state.incidents.map(incident => {
    const statusClass = incident.status === 'Resolved' ? 'incident-resolved' : incident.status === 'Acknowledged' ? 'incident-acknowledged' : 'incident-open';
    const actions = incident.status === 'Open'
      ? `<button class="mini-action" data-incident-action="ack" data-incident-id="${incident.id}">Acknowledge</button><button class="mini-action quiet" data-incident-action="resolve" data-incident-id="${incident.id}">Resolve</button>`
      : incident.status === 'Acknowledged'
        ? `<button class="mini-action" data-incident-action="resolve" data-incident-id="${incident.id}">Resolve</button>`
        : '<span class="resolved-check">✓ Resolved</span>';
    return `<article class="response-item" id="${incident.id}"><div class="response-item-top"><span class="response-kind ${incident.type}">${incident.type === 'help' ? 'HELP POINT' : 'CAMERA HEALTH'}</span><span class="incident-state ${statusClass}">${incident.status}</span></div><b>${escapeHtml(incident.title)}</b><small class="response-location">${escapeHtml(incident.location)} · ${incident.time} · ${incident.priority} priority</small><p>${escapeHtml(incident.detail)}</p><div class="response-actions">${actions}</div></article>`;
  }).join('');
  document.querySelector('#responseCount').textContent = openIncidents.length;
  document.querySelector('#openIncidentMetric').textContent = String(openIncidents.length).padStart(2, '0');
}

function renderMetrics() {
  const online = state.cameras.filter(camera => camera.state === 'Online').length;
  const attention = state.cameras.length - online;
  const health = Math.round((online / state.cameras.length) * 100);
  document.querySelector('#onlineMetric').innerHTML = `${online}<span class="metric-total"> / ${state.cameras.length}</span>`;
  document.querySelector('#attentionMetric').textContent = `${attention} need attention`;
  document.querySelector('#healthyChip').textContent = online;
  document.querySelector('#coverageValue').textContent = `${health}%`;
  document.querySelector('#healthMetric').textContent = health;
  document.querySelector('#healthBar').style.width = `${health}%`;
  document.querySelector('#healthLabel').textContent = health >= 90 ? 'Stable across campus' : 'Degraded feeds need review';
  document.querySelector('.map-legend .good').nextSibling.textContent = `Demo online ${online}`;
  document.querySelector('.map-legend .warn').nextSibling.textContent = `Demo degraded ${state.cameras.filter(camera => camera.state === 'Degraded').length}`;
  document.querySelector('.map-legend .down').nextSibling.textContent = `Demo offline ${state.cameras.filter(camera => camera.state !== 'Online' && camera.state !== 'Degraded').length}`;
  document.querySelector('.map-panel h2 .muted').textContent = `· ${state.cameras.length} sample feeds`;
  document.querySelector('#systemHealth').classList.toggle('system-attention', attention > 0);
  document.querySelector('#systemHealth span:last-child').textContent = attention ? `${attention} feed${attention === 1 ? '' : 's'} need attention` : 'All demo feeds healthy';
  document.querySelectorAll('.cam[data-camera]').forEach(marker => {
    const camera = byCamera(marker.dataset.camera);
    if (!camera) return;
    marker.classList.toggle('online', camera.state === 'Online');
    marker.classList.toggle('degraded', camera.state === 'Degraded');
    marker.classList.toggle('offline', camera.state !== 'Online' && camera.state !== 'Degraded');
  });
  document.querySelector('#trackChip').textContent = document.querySelector('#activeTracksMetric').textContent;
  document.querySelectorAll('.nav-count').forEach(count => {
    if (count.closest('.nav-item')?.getAttribute('href') === '#cameras') count.textContent = state.cameras.length;
    if (count.closest('.nav-item')?.getAttribute('href') === '#events') count.textContent = state.events.length;
  });
}

function setScenarioStatus(message, kind = 'ready') {
  const status = document.querySelector('#scenarioStatus');
  status.className = `scenario-status ${kind}`;
  status.innerHTML = `<span class="status-dot"></span>${escapeHtml(message)}`;
}
function resolveCameraIncident(cameraId) {
  state.incidents.filter(incident => incident.status !== 'Resolved' && incident.location.includes(cameraId)).forEach(incident => {
    incident.status = 'Resolved';
    incident.detail = `Feed restored at ${byCamera(cameraId)?.quality}; resolution recorded in the local audit timeline.`;
  });
  renderIncidents();
}
function lowerQuality({ announce = true } = {}) {
  const camera = byCamera('CAM-07');
  if (camera.state !== 'Online' && camera.state !== 'Degraded') {
    setScenarioStatus('Recover CAM-07 before lowering quality.', 'warning');
    return;
  }
  setCameraState('CAM-07', 'Degraded', '480p');
  const track = state.tracks.find(item => item.id === 'T-204');
  track.features.appearance = 0.78;
  track.confidence = scoreAssociation(track.features);
  track.rationale = `${track.confidence.toFixed(2)} match · degraded image · time and zone support continuity`;
  recordEvent({ title: 'Adaptive quality fallback verified', detail: 'CAM-07 · 480p profile active · analytic confidence monitored separately', type: 'camera', cameraId: 'CAM-07', priority: 'high', icon: '↗', color: 'amber-symbol' });
  const incident = state.incidents.find(item => item.id === 'INC-02');
  if (incident) { incident.status = 'Open'; incident.detail = 'Adaptive fallback is active at 480p; analytic confidence is shown separately.'; }
  renderIncidents();
  renderTracks();
  if (announce) setScenarioStatus(`Fallback active · CAM-07 at 480p · T-204 remains linked at ${track.confidence.toFixed(2)} confidence.`, 'warning');
}
function restoreFeed({ announce = true } = {}) {
  state.gapRun += 1;
  setCameraState('CAM-07', 'Online', '1080p');
  resolveCameraIncident('CAM-07');
  recordEvent({ title: 'Feed restored', detail: 'Student Hub East · CAM-07 returned to 1080p', type: 'camera', cameraId: 'CAM-07', priority: 'low', icon: '✓', color: 'green-symbol' });
  const track = state.tracks.find(item => item.id === 'T-204');
  if (track.status === 'Continuity held') {
    track.status = track.confidence >= 0.72 ? 'Linked' : 'Needs review';
    track.rationale = 'Feed manually restored after buffered gap · confidence threshold reapplied';
    const restoredEvent = recordEvent({ title: 'Track continuity restored', detail: `T-204 · CAM-07 recovered · ${Math.round(track.confidence * 100)}% confidence`, type: 'track', cameraId: 'CAM-07', trackId: 'T-204', priority: 'low', icon: '⌁', color: 'blue-symbol' });
    track.lastSeen = restoredEvent.time;
  }
  renderTracks();
  if (announce) setScenarioStatus('Recovered · CAM-07 is back at 1080p; open the event timeline to inspect the audit trail.', 'success');
}
function simulateGap({ automatic = true } = {}) {
  if (byCamera('CAM-07').state === 'Offline') {
    setScenarioStatus('CAM-07 already has no signal. Restore it before starting another gap.', 'warning');
    return;
  }
  const thisGap = ++state.gapRun;
  setCameraState('CAM-07', 'Signal gap', '3 sec gap buffer');
  const track = state.tracks.find(item => item.id === 'T-204');
  track.status = 'Continuity held';
  track.rationale = 'Short-gap buffer active · no new identity assertion during missing frames';
  recordEvent({ title: 'Short signal gap buffered', detail: 'CAM-07 · 3-second gap · ephemeral track memory retained', type: 'camera', cameraId: 'CAM-07', priority: 'med', icon: '↗', color: 'amber-symbol' });
  renderTracks();
  setScenarioStatus('Signal gap · short-lived track memory is holding continuity for 3 seconds.', 'warning');
  if (automatic) {
    setTimeout(() => {
      if (thisGap !== state.gapRun || byCamera('CAM-07').state !== 'Signal gap') return;
      setCameraState('CAM-07', 'Degraded', '480p');
      track.status = track.confidence >= 0.72 ? 'Linked' : 'Needs review';
      track.rationale = 'Continuity restored after 3-second gap · confidence remains visible';
      const restoredEvent = recordEvent({ title: 'Track continuity restored', detail: `T-204 · reacquired at Student Hub East · ${Math.round(track.confidence * 100)}% confidence`, type: 'track', cameraId: 'CAM-07', trackId: 'T-204', priority: 'low', icon: '⌁', color: 'blue-symbol' });
      track.lastSeen = restoredEvent.time;
      renderTracks();
      setScenarioStatus('Recovered after 3 seconds · T-204 continuity restored at the current confidence.', 'success');
    }, 3000);
  }
}
async function runResilienceScenario() {
  if (document.querySelector('#runScenario').disabled) return;
  const run = ++state.scenarioRun;
  state.gapRun += 1;
  document.querySelector('#runScenario').disabled = true;
  document.querySelector('#runScenario').textContent = 'Running scenario…';
  ['#degradeCamera', '#simulateGap', '#recoverFeed'].forEach(selector => { document.querySelector(selector).disabled = true; });
  restoreSeedState({ preserveButton: true, quiet: true });
  setScenarioStatus('Scenario started · CAM-07 fallback is being exercised against the sample track.', 'ready');
  lowerQuality();
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  await wait(1200);
  if (run !== state.scenarioRun) return;
  simulateGap({ automatic: false });
  await wait(3000);
  if (run !== state.scenarioRun) return;
  const track = state.tracks.find(item => item.id === 'T-204');
  setCameraState('CAM-07', 'Degraded', '480p');
  track.status = track.confidence >= 0.72 ? 'Linked' : 'Needs review';
  track.rationale = 'Continuity restored after 3-second gap · confidence remains visible';
  const restoredEvent = recordEvent({ title: 'Track continuity restored', detail: `T-204 · reacquired at Student Hub East · ${Math.round(track.confidence * 100)}% confidence`, type: 'track', cameraId: 'CAM-07', trackId: 'T-204', priority: 'low', icon: '⌁', color: 'blue-symbol' });
  track.lastSeen = restoredEvent.time;
  renderTracks();
  setScenarioStatus('Scenario complete · feed quality, gap buffer, and cross-camera continuity are in the event trail.', 'success');
  document.querySelector('#runScenario').disabled = false;
  document.querySelector('#runScenario').textContent = '↻ Run resilience scenario again';
  ['#degradeCamera', '#simulateGap', '#recoverFeed'].forEach(selector => { document.querySelector(selector).disabled = false; });
}

function restoreSeedState({ preserveButton = false, quiet = false } = {}) {
  state.scenarioRun += quiet ? 0 : 1;
  state.gapRun += 1;
  state.cameras = clone(cameraSeed);
  state.events = clone(eventSeed);
  state.tracks = clone(trackSeed);
  state.incidents = clone(incidentSeed);
  state.filter = 'All events';
  state.eventsExpanded = false;
  state.eventNumber = 106;
  state.simulationMinute = 42;
  state.simulationStep = 0;
  state.camerasExpanded = false;
  renderAll();
  answer.textContent = 'Try a question above. Answers use only the events and camera status visible in this demo.';
  evidenceBox.innerHTML = '<span>⌑</span> Sources will appear here';
  document.querySelector('#answerBox').classList.remove('answer-pop');
  setScenarioStatus('Ready · CAM-07 is degraded at 480p; CAM-11 is offline.', 'ready');
  if (!preserveButton) {
    const button = document.querySelector('#runScenario');
    button.disabled = false;
    button.textContent = '▶ Run resilience scenario';
    ['#degradeCamera', '#simulateGap', '#recoverFeed'].forEach(selector => { document.querySelector(selector).disabled = false; });
  }
  if (!quiet) toast('Demo state reset');
}

function evidenceTargets(ids) {
  evidenceBox.replaceChildren();
  const icon = document.createElement('span');
  icon.textContent = '⌑';
  evidenceBox.append(icon, document.createTextNode(' Sources: '));
  ids.forEach((id, index) => {
    const target = id.startsWith('CAM-') ? `row-${id}` : id;
    const link = document.createElement('button');
    link.type = 'button';
    link.className = 'evidence-link';
    link.dataset.evidenceTarget = target;
    link.textContent = id;
    evidenceBox.append(link);
    if (index < ids.length - 1) evidenceBox.append(document.createTextNode(' · '));
  });
}
function groundedAnswer(question) {
  const q = question.toLowerCase();
  const namedCamera = q.match(/cam[- ]?(\d{1,2})/i);
  const namedTrack = q.match(/t[- ]?(\d{3})/i);
  const trackId = namedTrack ? `T-${namedTrack[1]}` : 'T-204';
  const track = state.tracks.find(item => item.id === trackId);
  const cameraId = namedCamera ? `CAM-${namedCamera[1].padStart(2, '0')}` : null;
  const camera = cameraId && byCamera(cameraId);

  if (cameraId && !camera) return { text: `No camera record for ${cameraId} exists in this demo.`, sources: [] };
  if (namedTrack && !track) return { text: `No track record for ${trackId} exists in this demo.`, sources: [] };
  if (/(what happened|what occurred|show events|activity at)/.test(q)) {
    const atTime = q.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    if (atTime) {
      const clock = `${atTime[1].padStart(2, '0')}:${atTime[2]}`;
      const event = state.events.find(item => item.time === clock);
      if (event) return { text: `${event.time} · ${event.title}: ${event.detail}.`, sources: [event.id, event.cameraId].filter(Boolean) };
      return { text: `No event is recorded at ${clock} in the current demo timeline.`, sources: [] };
    }
  }
  if (camera && /(status|state|health|quality|online|offline|degrad|signal|feed)/.test(q)) {
    const detail = `${camera.name} (${camera.id}) is ${camera.state.toLowerCase()} at ${camera.quality}. Feed health and analytic confidence are tracked separately.`;
    return { text: detail, sources: [camera.id, ...state.events.filter(event => event.cameraId === camera.id).slice(0, 2).map(event => event.id)] };
  }
  if (/(help[- ]point|help button|emergency|distress|incident|response)/.test(q)) {
    const incident = state.incidents.find(item => item.type === 'help');
    const event = state.events.find(item => item.incidentId === 'INC-01' && /help point activated/i.test(item.title));
    return { text: `The East Gate help point activated at ${event?.time || incident.time}. Response status: ${incident?.status || 'recorded'}. The related camera is CAM-11 (${byCamera('CAM-11').state.toLowerCase()}).`, sources: ['INC-01', event?.id, 'CAM-11'].filter(Boolean) };
  }
  if (/(restricted|loading dock|zone)/.test(q)) {
    const event = state.events.find(item => /restricted zone/.test(item.title.toLowerCase()));
    if (!event) return { text: 'No restricted-zone event is present in the current demo records.', sources: [] };
    return { text: `The Loading Dock restricted-zone event was recorded at ${event.time}: ${event.title.toLowerCase()}. The sample event is marked “No action needed.”`, sources: [event.id, 'CAM-12'] };
  }
  if (/(threshold|confidence|re-ident|reident|association|match|review|ambiguous)/.test(q)) {
    const pending = state.tracks.filter(item => item.status === 'Needs review');
    const detail = namedTrack && track
      ? `${track.id} has a ${Math.round(track.confidence * 100)}% weighted sample score and is currently marked “${track.status}.” The automatic link threshold is 72%; operator decisions are recorded.`
      : pending.length
        ? `${pending.length} candidate match${pending.length === 1 ? '' : 'es'} below the 0.72 threshold remain unlinked for operator review: ${pending.map(item => `${item.id} (${Math.round(item.confidence * 100)}%)`).join(', ')}.`
        : 'No candidate matches are waiting for review. Links above the 0.72 threshold and operator decisions remain visible in the track table.';
    return { text: `${detail} Track tokens are anonymous and do not identify a person.`, sources: ['tracks'] };
  }
  if (/(where|last seen|location|track|t-\d{3})/.test(q)) {
    if (!track) return { text: `No track record for ${trackId} exists in this demo.`, sources: [] };
    const requestedTime = q.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
    if (requestedTime) {
      const requestedClock = `${requestedTime[1].padStart(2, '0')}:${requestedTime[2]}`;
      const matchingEvent = state.events.find(item => item.trackId === track.id && item.time === requestedClock);
      if (matchingEvent) {
        return { text: `${track.id} has a track event at ${requestedClock}: ${matchingEvent.detail}. This is the recorded demo event; the current last-seen value is ${track.lastSeen}.`, sources: [matchingEvent.cameraId, matchingEvent.id].filter(Boolean) };
      }
      const lastLocation = track.route.split(' → ').at(-1);
      const lastRecord = track.status === 'Needs review' || track.status === 'Kept separate'
        ? `The latest candidate sighting is at ${lastLocation} (${track.cameraId}) at ${track.lastSeen}; it is not a confirmed cross-camera link.`
        : `The available track record last places it on ${track.route} at ${track.lastSeen}.`;
      return { text: `No ${track.id} sighting is recorded at ${requestedTime[0]}. ${lastRecord} Camera events are not treated as person sightings.`, sources: [track.cameraId, ...state.events.filter(event => event.trackId === track.id).slice(0, 2).map(event => event.id)] };
    }
    const lastLocation = track.route.split(' → ').at(-1);
    if (track.status === 'Needs review' || track.status === 'Kept separate') {
      return { text: `No cross-camera link is confirmed for ${track.id}. Its latest candidate sighting is at ${lastLocation} (${track.cameraId}) at ${track.lastSeen}; the ${Math.round(track.confidence * 100)}% candidate is ${track.status === 'Needs review' ? 'waiting for human review' : 'kept separate'}.`, sources: [track.cameraId, ...state.events.filter(event => event.trackId === track.id).slice(0, 2).map(event => event.id)] };
    }
    const certainty = track.status === 'Continuity held' ? 'The feed is in a short signal gap; location is not updated until a frame returns.' : `Association status: ${track.status.toLowerCase()}.`;
    return { text: `${track.id} was last recorded on the route ${track.route} at ${track.lastSeen} (${track.cameraId}). ${certainty} Match confidence: ${Math.round(track.confidence * 100)}%.`, sources: [track.cameraId, ...state.events.filter(event => event.trackId === track.id).slice(0, 2).map(event => event.id)] };
  }
  if (/(camera|degrad|offline|attention|health|network|feed)/.test(q)) {
    const attention = state.cameras.filter(item => item.state !== 'Online');
    if (!attention.length) return { text: 'All 12 demo camera feeds are online. This status is from the local simulation.', sources: ['cameras'] };
    return { text: `${attention.length} camera feed${attention.length === 1 ? '' : 's'} need attention: ${attention.map(item => `${item.id} ${item.name} is ${item.state.toLowerCase()} (${item.quality})`).join('; ')}.`, sources: [...attention.map(item => item.id), ...state.events.filter(event => event.type === 'camera').slice(0, 2).map(event => event.id)] };
  }
  return { text: 'I found no supporting record for that question in this demo. Try a track location, camera status, help point, restricted-zone event, or match-confidence question.', sources: [] };
}
function ask(raw) {
  const question = raw.trim();
  if (!question) return;
  const result = groundedAnswer(question);
  answer.textContent = result.text;
  if (result.sources.length) evidenceTargets([...new Set(result.sources)]);
  else {
    evidenceBox.replaceChildren();
    const icon = document.createElement('span');
    icon.textContent = '⌑';
    evidenceBox.append(icon, document.createTextNode(' No matching source found · no unsupported answer returned'));
  }
  document.querySelector('.answer-time').textContent = 'demo records';
  document.querySelector('#answerBox').classList.remove('answer-pop');
  void document.querySelector('#answerBox').offsetWidth;
  document.querySelector('#answerBox').classList.add('answer-pop');
}

function renderAll() {
  renderCameras();
  renderEvents();
  renderTracks();
  renderIncidents();
  renderMetrics();
}

document.querySelector('#allCameras').addEventListener('click', () => {
  state.camerasExpanded = !state.camerasExpanded;
  renderCameras();
});
document.querySelector('#cameraLink').addEventListener('click', () => document.querySelector('#cameras').scrollIntoView({ behavior: 'smooth', block: 'center' }));
document.querySelector('#loadEvents').addEventListener('click', () => { state.eventsExpanded = !state.eventsExpanded; renderEvents(); });
document.querySelector('#filterBtn').addEventListener('click', () => {
  const filters = ['All events', 'Camera health', 'Track events', 'Safety events'];
  state.filter = filters[(filters.indexOf(state.filter) + 1) % filters.length];
  state.eventsExpanded = false;
  renderEvents();
});
document.querySelector('#degradeCamera').addEventListener('click', () => lowerQuality());
document.querySelector('#simulateGap').addEventListener('click', () => simulateGap());
document.querySelector('#recoverFeed').addEventListener('click', () => restoreFeed());
document.querySelector('#runScenario').addEventListener('click', runResilienceScenario);
document.querySelector('#judgeDemoBtn').addEventListener('click', () => {
  document.querySelector('#scenario').scrollIntoView({ behavior: 'smooth', block: 'start' });
  runResilienceScenario();
});
document.querySelector('#showEvidenceBtn').addEventListener('click', () => {
  document.querySelector('#events').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.querySelector('#resetScenario').addEventListener('click', () => restoreSeedState());
document.querySelector('#queryForm').addEventListener('submit', event => { event.preventDefault(); ask(document.querySelector('#queryInput').value); });
document.querySelectorAll('.suggestion').forEach(button => button.addEventListener('click', () => {
  document.querySelector('#queryInput').value = button.textContent;
  ask(button.textContent);
}));

document.querySelector('#trackList').addEventListener('click', event => {
  const button = event.target.closest('[data-track-action]');
  if (!button) return;
  const track = state.tracks.find(item => item.id === button.dataset.trackId);
  if (!track || track.status !== 'Needs review') return;
  if (button.dataset.trackAction === 'confirm') {
    track.status = 'Linked by operator';
    track.rationale = `${Math.round(track.confidence * 100)}% score · operator approved below-threshold link · audit recorded`;
    recordEvent({ title: 'Track candidate approved by operator', detail: `${track.id} · ${Math.round(track.confidence * 100)}% candidate · human decision`, type: 'track', cameraId: track.cameraId, trackId: track.id, priority: 'med', icon: '⌁', color: 'blue-symbol' });
  } else {
    track.status = 'Kept separate';
    track.rationale = `${Math.round(track.confidence * 100)}% score · operator kept candidate unlinked · audit recorded`;
    recordEvent({ title: 'Track candidate kept separate', detail: `${track.id} · ${Math.round(track.confidence * 100)}% candidate · human decision`, type: 'track', cameraId: track.cameraId, trackId: track.id, priority: 'low', icon: '✓', color: 'green-symbol' });
  }
  renderTracks();
  toast(`${track.id} review decision recorded`);
});

document.querySelector('#responseList').addEventListener('click', event => {
  const button = event.target.closest('[data-incident-action]');
  if (!button) return;
  const incident = state.incidents.find(item => item.id === button.dataset.incidentId);
  if (!incident || incident.status === 'Resolved') return;
  const action = button.dataset.incidentAction;
  incident.status = action === 'ack' ? 'Acknowledged' : 'Resolved';
  recordEvent({
    title: action === 'ack' ? 'Incident acknowledged' : 'Incident resolved',
    detail: `${incident.id} · ${incident.title} · operator action recorded`,
    type: 'operator', priority: 'low', icon: action === 'ack' ? '✓' : '✓', color: 'green-symbol', incidentId: incident.id
  });
  renderIncidents();
  toast(`${incident.id} ${action === 'ack' ? 'acknowledged' : 'resolved'}`);
});

document.querySelector('#eventsList').addEventListener('click', event => {
  const row = event.target.closest('[data-event]');
  if (row) row.classList.toggle('event-selected');
});
document.addEventListener('click', event => {
  const marker = event.target.closest('[data-camera]');
  if (marker?.matches('.camera-row-button')) {
    const camera = byCamera(marker.dataset.camera);
    const mapMarker = document.querySelector(`.cam[data-camera="${marker.dataset.camera}"]`);
    if (mapMarker) {
      mapMarker.classList.add('evidence-selected');
      setTimeout(() => mapMarker.classList.remove('evidence-selected'), 1600);
    }
    toast(`${camera.id} · ${camera.state} · ${camera.quality} · ${camera.type}`);
    return;
  }
  if (marker && marker.matches('.cam')) {
    state.camerasExpanded = true;
    renderCameras();
    document.querySelector(`#row-${marker.dataset.camera}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.querySelector(`#row-${marker.dataset.camera}`)?.classList.add('camera-selected');
    setTimeout(() => document.querySelector(`#row-${marker.dataset.camera}`)?.classList.remove('camera-selected'), 1600);
    return;
  }
  const evidence = event.target.closest('[data-evidence-target]');
  if (evidence) {
    const id = evidence.dataset.evidenceTarget;
    if (id.startsWith('row-CAM-') && !document.getElementById(id)) {
      state.camerasExpanded = true;
      renderCameras();
    }
    if (id.startsWith('EV-') && !document.getElementById(id)) {
      state.filter = 'All events';
      state.eventsExpanded = true;
      renderEvents();
    }
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target?.classList.add('evidence-selected');
    setTimeout(() => target?.classList.remove('evidence-selected'), 1800);
  }
});

document.querySelector('#exportBtn').addEventListener('click', () => {
  const snapshot = {
    product: 'Campus Vision AI', mode: 'simulated proof of concept', campus: 'North Campus',
    generatedAt: new Date().toISOString(),
    cameraSummary: {
      total: state.cameras.length,
      online: state.cameras.filter(camera => camera.state === 'Online').length,
      degraded: state.cameras.filter(camera => camera.state === 'Degraded').length,
      offline: state.cameras.filter(camera => camera.state !== 'Online' && camera.state !== 'Degraded').length,
      feeds: state.cameras.map(({ id, name, type, quality, state: status }) => ({ id, name, type, quality, status }))
    },
    anonymousTracks: state.tracks,
    incidents: state.incidents,
    events: state.events,
    guardrails: ['anonymous ephemeral track tokens', 'human review below confidence threshold', 'no face templates or identity lookup', 'sample data only']
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'campus-vision-ai-snapshot.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast('Current demo snapshot exported');
});

document.querySelector('.map-expand').addEventListener('click', () => {
  document.querySelector('.map-panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
  toast('North Campus map focused');
});
document.querySelector('.campus-select').addEventListener('click', () => toast('North Campus is the active demo workspace'));
document.querySelector('#filterBtn').title = 'Cycle event filters';

const localCameraPanel = document.querySelector('#localCamera');
const localVideo = document.querySelector('#localVideo');
const localCamBtn = document.querySelector('#localCamBtn');
function stopLocalCamera() {
  if (state.localCameraStream) state.localCameraStream.getTracks().forEach(track => track.stop());
  state.localCameraStream = null;
  localVideo.srcObject = null;
  localCameraPanel.hidden = true;
  localCamBtn.textContent = '◉ Use laptop cam';
  toast('Laptop camera stopped');
}
localCamBtn.addEventListener('click', async () => {
  if (state.localCameraStream) { localCameraPanel.hidden = false; return; }
  if (!navigator.mediaDevices?.getUserMedia) { toast('Camera preview needs localhost or a secure browser page'); return; }
  try {
    localCamBtn.disabled = true;
    localCamBtn.textContent = 'Connecting…';
    state.localCameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
    localVideo.srcObject = state.localCameraStream;
    localCameraPanel.hidden = false;
    localCamBtn.textContent = 'Camera active';
    toast('Local preview started · no video is uploaded');
  } catch (error) {
    state.localCameraStream = null;
    localCamBtn.textContent = '◉ Use laptop cam';
    toast(error.name === 'NotAllowedError' ? 'Allow camera access to show a local preview' : error.name === 'NotFoundError' ? 'No laptop camera was found' : 'Could not start the local preview');
  } finally {
    localCamBtn.disabled = false;
  }
});
document.querySelector('#stopLocalCam').addEventListener('click', stopLocalCamera);
window.addEventListener('pagehide', () => {
  if (state.localCameraStream) state.localCameraStream.getTracks().forEach(track => track.stop());
});

document.querySelectorAll('nav .nav-item').forEach(link => link.addEventListener('click', event => {
  const href = link.getAttribute('href');
  if (!href?.startsWith('#')) return;
  const target = document.querySelector(href);
  if (target) {
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}));
document.querySelector('[href="#overview"]').addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const visionForm = document.querySelector('#visionForm');
const visionApiUrl = document.querySelector('#visionApiUrl');
const visionStatus = document.querySelector('#visionStatus');
const visionResults = document.querySelector('#visionResults');
const savedVisionApi = localStorage.getItem('campusVisionApiUrl');
if (savedVisionApi) visionApiUrl.value = savedVisionApi;

function showVisionStatus(message, stateName = '') {
  visionStatus.textContent = message;
  visionStatus.className = `vision-status${stateName ? ` ${stateName}` : ''}`;
}

function renderVisionResults(data) {
  visionResults.replaceChildren();
  visionResults.hidden = false;
  const summary = document.createElement('p');
  summary.className = 'vision-summary';
  summary.textContent = `${data.filename}: ${data.unique_clip_tracks} temporary track${data.unique_clip_tracks === 1 ? '' : 's'} across ${data.frames_processed} frames · ${data.tracker} · ${data.model}`;
  visionResults.append(summary);

  const table = document.createElement('table');
  table.className = 'vision-table';
  table.innerHTML = '<thead><tr><th>Clip track</th><th>Frames seen</th><th>Avg. confidence</th></tr></thead>';
  const body = document.createElement('tbody');
  (data.tracks || []).slice(0, 30).forEach(track => {
    const row = document.createElement('tr');
    [String(track.track_id), String(track.frames_seen), `${Math.round(track.average_confidence * 100)}%`].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });
    body.append(row);
  });
  table.append(body);
  visionResults.append(table);

  const note = document.createElement('p');
  note.className = 'privacy-footnote';
  note.textContent = data.privacy_note || 'Track IDs apply only to this clip.';
  visionResults.append(note);
}

visionForm.addEventListener('submit', async event => {
  event.preventDefault();
  const file = document.querySelector('#visionVideo').files[0];
  if (!file) { showVisionStatus('Choose a video clip first.', 'warning'); return; }
  let baseUrl;
  try {
    baseUrl = new URL(visionApiUrl.value.trim());
    if (!['http:', 'https:'].includes(baseUrl.protocol)) throw new Error('protocol');
  } catch {
    showVisionStatus('Enter a valid HTTP or HTTPS inference API URL.', 'warning');
    return;
  }
  localStorage.setItem('campusVisionApiUrl', baseUrl.origin + baseUrl.pathname.replace(/\/$/, ''));
  const apiBase = baseUrl.toString().replace(/\/$/, '');
  const button = document.querySelector('#analyzeVideoBtn');
  const formData = new FormData();
  formData.append('file', file);
  formData.append('tracker', document.querySelector('#visionTracker').value);
  button.disabled = true;
  visionResults.hidden = true;
  showVisionStatus('Uploading clip and running inference. The first run may download model weights.', 'loading');
  try {
    const response = await fetch(`${apiBase}/api/analyze`, { method: 'POST', body: formData });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.detail || `Inference API returned ${response.status}.`);
    renderVisionResults(data);
    showVisionStatus('Analysis complete. Track IDs are temporary and clip-local.', 'success');
  } catch (error) {
    showVisionStatus(`Could not analyze this clip: ${error.message}. Start the API and check its URL/CORS settings.`, 'warning');
  } finally {
    button.disabled = false;
  }
});

renderAll();
