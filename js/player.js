/*
 * Minimal music player. Never autoplays: audio starts only after a click.
 * Supports audio files (assets/audio/) and in-browser generated ambient tracks.
 */
import { subscribe } from './animations.js';

export function initPlayer(playlist) {
  const el = document.getElementById('player');
  const toggle = document.getElementById('playerToggle');
  const playBtn = document.getElementById('playBtn');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const vol = document.getElementById('volume');
  const title = document.getElementById('trackTitle');
  const artist = document.getElementById('trackArtist');
  const index = document.getElementById('trackIndex');
  const scope = document.getElementById('scope');
  const sctx = scope.getContext('2d');

  if (!playlist.length) { el.remove(); toggle.remove(); return; }

  let ac, master, analyser, data;
  let idx = 0, playing = false, current = null;
  const audioEl = new Audio();
  audioEl.preload = 'none';
  audioEl.crossOrigin = 'anonymous';
  let mediaNode = null;

  const ensureCtx = () => {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain();
    master.gain.value = +vol.value;
    analyser = ac.createAnalyser();
    analyser.fftSize = 512;
    data = new Uint8Array(analyser.fftSize);
    master.connect(analyser).connect(ac.destination);
  };

  const pad2 = (n) => String(n).padStart(2, '0');
  const show = () => {
    const t = playlist[idx];
    title.textContent = t.title;
    artist.textContent = t.artist || '';
    index.textContent = `TRK ${pad2(idx + 1)}/${pad2(playlist.length)}`;
  };

  /* --- generated ambient pad --- */
  function startSynth(t) {
    const out = ac.createGain();
    out.gain.setValueAtTime(0, ac.currentTime);
    out.gain.linearRampToValueAtTime(0.22, ac.currentTime + 2.5);
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 2;
    const lfo = ac.createOscillator();
    const lfoGain = ac.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 500;
    lfo.connect(lfoGain).connect(filter.frequency);
    filter.connect(out).connect(master);

    const oscs = [lfo];
    t.chord.forEach((semi, i) => {
      const f = t.root * Math.pow(2, semi / 12);
      [-6, 6].forEach((det) => {
        const o = ac.createOscillator();
        o.type = i === 0 ? 'triangle' : 'sawtooth';
        o.frequency.value = f;
        o.detune.value = det;
        const g = ac.createGain();
        g.gain.value = i === 0 ? 0.18 : 0.05;
        o.connect(g).connect(filter);
        oscs.push(o);
      });
    });
    // slow pulse an octave up
    const pulse = ac.createOscillator();
    pulse.type = 'sine';
    pulse.frequency.value = t.root * 2;
    const pg = ac.createGain();
    pg.gain.value = 0;
    const plfo = ac.createOscillator();
    plfo.frequency.value = 0.5;
    const plg = ac.createGain();
    plg.gain.value = 0.04;
    plfo.connect(plg).connect(pg.gain);
    pulse.connect(pg).connect(out);
    oscs.push(pulse, plfo);

    oscs.forEach((o) => o.start());
    return {
      stop() {
        const now = ac.currentTime;
        out.gain.cancelScheduledValues(now);
        out.gain.setValueAtTime(out.gain.value, now);
        out.gain.linearRampToValueAtTime(0, now + 0.6);
        oscs.forEach((o) => o.stop(now + 0.7));
        setTimeout(() => out.disconnect(), 800);
      },
      pause() { this.stop(); },
    };
  }

  function startFile(t) {
    if (!mediaNode) { mediaNode = ac.createMediaElementSource(audioEl); mediaNode.connect(master); }
    if (!audioEl.src.endsWith(t.src)) audioEl.src = t.src;
    audioEl.play().catch(() => { title.textContent = 'File audio tidak ditemukan'; setPlaying(false); });
    return { stop() { audioEl.pause(); audioEl.currentTime = 0; }, pause() { audioEl.pause(); } };
  }
  audioEl.addEventListener('ended', () => go(1));

  const setPlaying = (v) => {
    playing = v;
    el.classList.toggle('is-playing', v);
    playBtn.querySelector('use').setAttribute('href', v ? '#i-pause' : '#i-play');
    playBtn.setAttribute('aria-label', v ? 'Jeda' : 'Putar');
  };

  const play = () => {
    ensureCtx();
    ac.resume();
    const t = playlist[idx];
    current = t.type === 'file' ? startFile(t) : startSynth(t);
    setPlaying(true);
  };
  const pause = () => { current?.pause(); current = null; setPlaying(false); };
  const go = (d) => {
    const was = playing;
    current?.stop(); current = null;
    idx = (idx + d + playlist.length) % playlist.length;
    show();
    if (was) play(); else setPlaying(false);
  };

  toggle.addEventListener('click', () => {
    const open = el.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  nextBtn.addEventListener('click', () => go(1));
  prevBtn.addEventListener('click', () => go(-1));
  vol.addEventListener('input', () => { if (master) master.gain.value = +vol.value; });
    show();

  // oscilloscope: drawn only when the panel is open
  const W = scope.width, H = scope.height;
  const bars = [...document.querySelectorAll('#playerToggle .wave i')];
  subscribe((now) => {
    bars.forEach((b, i) => {
      const h = playing ? 0.3 + 0.7 * Math.abs(Math.sin(now / 260 + i * 0.9)) : 0.3;
      b.style.height = `${(h * 100).toFixed(0)}%`;
    });
    if (!el.classList.contains('is-open')) return;
    sctx.clearRect(0, 0, W, H);
    sctx.strokeStyle = 'rgba(182,193,200,.25)';
    sctx.beginPath(); sctx.moveTo(0, H / 2); sctx.lineTo(W, H / 2); sctx.stroke();
    if (!playing || !analyser) return;
    analyser.getByteTimeDomainData(data);
    sctx.strokeStyle = '#02d2e3';
    sctx.lineWidth = 1.5;
    sctx.beginPath();
    for (let i = 0; i < data.length; i += 4) {
      const x = (i / data.length) * W;
      const y = (data[i] / 255) * H;
      i ? sctx.lineTo(x, y) : sctx.moveTo(x, y);
    }
    sctx.stroke();
  }, () => 33);
}
