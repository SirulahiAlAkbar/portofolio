/*
 * A spiral galaxy painted pixel by pixel, already tilted: warm bulge, two arms of mint starlight
 * with dark dust lanes along their inner edge. Used as a sprite in the hero and drawn into the contact sky.
 */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function galaxyCanvas(size = 384, { tilt = 0.42, squash = 0.36, seed = 7 } = {}) {
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.03, y * 2.03) * 0.3 + vn(x * 4.1, y * 4.1) * 0.15;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const g = cv.getContext('2d'), img = g.createImageData(size, size), px = img.data;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const sx = (i / size) * 2 - 1, sy = (j / size) * 2 - 1;
      // screen -> galaxy plane: undo the roll, then stretch the squashed axis back out
      const gx = (sx * ct + sy * st) * 1.05, gy = (-sx * st + sy * ct) / squash * 1.05;
      const r = Math.hypot(gx, gy);
      if (r > 1.1) continue;
      const th = Math.atan2(gy, gx), lr = Math.log(r + 0.04);
      const n = fbm(gx * 3.5 + 10, gy * 3.5);
      const arm = Math.pow(0.5 + 0.5 * Math.cos(2 * th - 5.2 * lr), 2.2);
      const lane = Math.pow(0.5 + 0.5 * Math.cos(2 * th - 5.2 * lr - 0.75), 7) * smooth(0.06, 0.25, r);
      const bulge = Math.exp(-((r / 0.13) ** 2));
      const disk = Math.exp(-r * 3.1);
      let b = bulge * 1.4 + disk * (0.18 + 1.1 * arm * (0.45 + 0.8 * n));
      b *= 1 - 0.7 * lane * (0.6 + 0.4 * n);
      b *= smooth(1.08, 0.7, r);
      if (arm > 0.55 && hash(i, j) > 0.992) b += 0.6 * disk;      // young star clusters along the arms
      const a = 1 - Math.exp(-b * 1.7);
      const w = smooth(0.45, 0.04, r);                              // warm in the middle, mint outside
      const k = (j * size + i) * 4;
      px[k] = 168 + 87 * w; px[k + 1] = 212 + 20 * w; px[k + 2] = 214 - 34 * w; px[k + 3] = a * 255;
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}
