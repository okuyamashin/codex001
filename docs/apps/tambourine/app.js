const pad = document.querySelector('#pad');
const motion = document.querySelector('#motion');
const message = document.querySelector('#status');
let audio, active = false, timer, gravity, lastHit = -Infinity, armed = true;

// Fetch before the first gesture, decode once the audio context is unlocked.
const clips = {};
for (const name of ['tap', 'shake']) {
  clips[name] = { bytes: fetch(name + '.wav').then(response => {
    if (!response.ok) throw Error('Sample unavailable');
    return response.arrayBuffer();
  }).catch(() => null) };
}

function unlock() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state !== 'running') audio.resume();
  for (const clip of Object.values(clips)) {
    clip.ready ??= clip.bytes.then(bytes => audio.decodeAudioData(bytes)).catch(() => null);
  }
}

async function hit(volume = 1, kind = 'tap') {
  unlock();
  const buffer = await clips[kind].ready;
  if (!buffer) {
    message.textContent = '音を読み込めません。ページを再読み込みしてください。';
    return;
  }
  const now = audio.currentTime;
  const rate = .92 + Math.random() * .06;
  function play(pitch, level, delay) {
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = pitch;
    const gain = audio.createGain();
    gain.gain.value = volume * level;
    source.connect(gain).connect(audio.destination);
    source.start(now + delay);
  }
  play(rate, .81, 0);
  // Lower, slightly staggered jingles add body on small phone speakers.
  play(rate * .61, .46, kind === 'tap' ? .004 : .018 + Math.random() * .014);
  pad.getAnimations().forEach(a => a.cancel());
  pad.animate({transform:['scale(.93) rotate(-8deg)','rotate(6deg)','rotate(0deg)']}, {duration:220});
}

pad.onpointerdown = e => { if (e.button === 0) hit(); };
pad.onclick = e => { if (!e.detail) hit(); };

const valid = v => v && [v.x,v.y,v.z].every(Number.isFinite);
function shake(event) {
  let a = event.acceleration;
  if (!valid(a)) {
    const g = event.accelerationIncludingGravity;
    if (!valid(g)) return;
    gravity ??= {x:g.x,y:g.y,z:g.z};
    a = {};
    for (const k of ['x','y','z']) {
      a[k] = g[k] - gravity[k];
      gravity[k] += .15*a[k];
    }
  }
  if (timer) {
    clearTimeout(timer);
    timer = null;
    message.textContent = 'センサー接続中。スマホを軽く振ってね！';
  }
  const strength = Math.hypot(a.x,a.y,a.z);
  const now = performance.now();
  if (strength < 4) armed = true;
  if (strength > 7 && armed && now-lastHit > 105 && !document.hidden) {
    lastHit = now;
    armed = false;
    hit(Math.min(1.35,.4+strength/22), 'shake');
  }
}

function stop(text) {
  clearTimeout(timer);
  window.removeEventListener('devicemotion',shake);
  active = false;
  motion.setAttribute('aria-pressed','false');
  motion.textContent = '振って鳴らすモードをオン';
  message.textContent = text;
}

motion.onclick = async () => {
  if (active) return stop('タップで演奏できます。');
  unlock();
  const api = window.DeviceMotionEvent;
  const fallback = 'センサーが使えません。タップで演奏できます。';
  if (!api) return stop(fallback);
  try {
    if (api.requestPermission && await api.requestPermission() !== 'granted') return stop(fallback);
  } catch { return stop(fallback); }
  gravity = null;
  active = armed = true;
  motion.setAttribute('aria-pressed','true');
  motion.textContent = '振って鳴らすモードをオフ';
  message.textContent = 'センサーを確認中…';
  timer = setTimeout(() => stop(fallback),3500);
  window.addEventListener('devicemotion',shake);
};
