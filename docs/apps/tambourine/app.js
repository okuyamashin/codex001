const pad = document.querySelector('#pad');
const motion = document.querySelector('#motion');
const message = document.querySelector('#status');
let audio, sample, active = false, timer, gravity, lastHit = -Infinity, armed = true;

// A short skin impact followed by staggered pairs of metal jingles.
function makeSample(ctx) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.ceil(rate * .55), rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    data[i] = .32 * Math.sin(2*Math.PI*(184*t - 230*t*t))*Math.exp(-32*t);
  }
  for (const delay of [0,.008,.017,.032,.057,.083]) {
    const start = Math.round(delay * rate);
    const frequencies = [2670,3830,5130,7140,8650,10300].map(f => f*(.94+.12*Math.random()));
    let prev = 0;
    for (let i = start; i < data.length; i++) {
      const t = (i-start)/rate;
      const noise = Math.random() - .5;
      let sound = .29*(noise-prev)*Math.exp(-52*t);
      prev = noise;
      for (const f of frequencies) sound += .032*Math.sin(2*Math.PI*f*t)*Math.exp(-14*t);
      data[i] += sound*Math.exp(-14*delay);
    }
  }
  return buffer;
}

function unlock() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state !== 'running') audio.resume();
  sample ??= makeSample(audio);
}

function hit(volume = 1) {
  unlock();
  const source = audio.createBufferSource();
  source.buffer = sample;
  source.playbackRate.value = .94 + Math.random()*.12;
  const gain = audio.createGain();
  gain.gain.value = volume;
  source.connect(gain).connect(audio.destination);
  source.start();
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
    hit(Math.min(1.35,.4+strength/22));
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
