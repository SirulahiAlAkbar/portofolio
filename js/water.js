/*
 * Water under the project ring: a height-field ripple simulation on a small grid, stretched over the floor
 * where the cards are reflected. Moving the pointer over the floor trails ripples, a tap or click drops a bigger one.
 * The grid is wider than it is tall, so ripples spread as flat ellipses, the way water looks seen at an angle.
 * Rendering is a light map from the surface slope: crests catch a cool highlight, troughs darken the reflection.
 * The loop sleeps as soon as the water is calm again and never runs off screen or under reduced motion.
 */
export function createWater(host) {
  const cv = document.createElement('canvas');
  cv.className = 'ring__water';
  cv.setAttribute('aria-hidden', 'true');
  host.append(cv);
  const ctx = cv.getContext('2d');
  let gw = 0, gh = 0, cur, prev, img, top = 0, W = 0, H = 0, raf = 0, visible = true, lx = -1, ly = -1;

  function size(waterTop) {
    top = Math.round(waterTop);
    W = host.clientWidth; H = Math.max(40, host.clientHeight - top);
    cv.style.top = `${top}px`; cv.style.height = `${H}px`;
    gw = Math.max(80, Math.min(260, Math.round(W / 5.5)));
    gh = Math.max(20, Math.round(H / 2.4));
    cv.width = gw; cv.height = gh;
    cur = new Float32Array(gw * gh); prev = new Float32Array(gw * gh);
    img = ctx.createImageData(gw, gh);
    ctx.clearRect(0, 0, gw, gh);
  }

  // a smooth bump of radius r grid cells
  function drop(gx, gy, r, s) {
    const x0 = Math.max(1, Math.floor(gx - r)), x1 = Math.min(gw - 2, Math.ceil(gx + r));
    const y0 = Math.max(1, Math.floor(gy - r)), y1 = Math.min(gh - 2, Math.ceil(gy + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - gx, (y - gy) * 1.6) / r;
      if (d < 1) cur[y * gw + x] += s * 0.5 * (1 + Math.cos(Math.PI * d));
    }
    if (!raf && visible) raf = requestAnimationFrame(loop);
  }

  function step() {
    for (let y = 1; y < gh - 1; y++) {
      const row = y * gw;
      for (let x = 1; x < gw - 1; x++) {
        const i = row + x;
        prev[i] = ((cur[i - 1] + cur[i + 1] + cur[i - gw] + cur[i + gw]) * 0.5 - prev[i]) * 0.972;
      }
    }
    const t = cur; cur = prev; prev = t;
  }

  function render() {
    const d = img.data;
    let energy = 0;
    for (let y = 1; y < gh - 1; y++) {
      const row = y * gw;
      // far rows (top) are fainter, like water fading into the distance
      const depth = 0.45 + 0.55 * (y / gh);
      for (let x = 1; x < gw - 1; x++) {
        const i = row + x, o = i * 4;
        const l = ((cur[i - 1] - cur[i + 1]) * 0.7 + (cur[i - gw] - cur[i + gw])) * depth;
        energy += Math.abs(cur[i]);
        if (l > 0) { d[o] = 214; d[o + 1] = 242; d[o + 2] = 232; d[o + 3] = Math.min(235, l * 95); }
        else { d[o] = 2; d[o + 1] = 12; d[o + 2] = 14; d[o + 3] = Math.min(170, -l * 70); }
      }
    }
    ctx.putImageData(img, 0, 0);
    return energy / (gw * gh);
  }

  function loop() {
    raf = 0;
    step();
    const e = render();
    if (e < 0.0015) { cur.fill(0); prev.fill(0); ctx.clearRect(0, 0, gw, gh); return; }
    if (visible) raf = requestAnimationFrame(loop);
  }

  const toGrid = (e) => {
    const r = host.getBoundingClientRect();
    const y = e.clientY - r.top - top;
    if (y < 0 || y > H) return null;
    return [((e.clientX - r.left) / W) * gw, (y / H) * gh];
  };
  // the pointer leaves a trail: drops are spaced along the path so fast moves still draw a wake
  host.addEventListener('pointermove', (e) => {
    const g = toGrid(e);
    if (!g) { lx = -1; return; }
    if (lx < 0) { lx = g[0]; ly = g[1]; }
    const dist = Math.hypot(g[0] - lx, g[1] - ly), n = Math.min(8, Math.floor(dist / 2.5));
    for (let k = 1; k <= n; k++) drop(lx + ((g[0] - lx) * k) / n, ly + ((g[1] - ly) * k) / n, 2.6, 1.1);
    if (n) { lx = g[0]; ly = g[1]; }
  });
  host.addEventListener('pointerleave', () => { lx = -1; });
  host.addEventListener('pointerdown', (e) => { const g = toGrid(e); if (g) drop(g[0], g[1], 5, 6); });

  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (!visible && raf) { cancelAnimationFrame(raf); raf = 0; } }).observe(host);

  return { size, drop: (fx, fy, s = 4) => drop(fx * gw, fy * gh, 4, s) };
}
