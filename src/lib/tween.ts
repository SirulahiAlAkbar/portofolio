/* Mesin tween kecil: satu loop requestAnimationFrame untuk semua gerak hero. */

export type Ease = (t: number) => number;

export const ease = {
  out3: (t: number) => 1 - (1 - t) ** 3,
  out4: (t: number) => 1 - (1 - t) ** 4,
  in2: (t: number) => t * t,
  io2: (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
  io3: (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  // mendarat lembut tanpa memantul
  land: (t: number) => 0.55 * Math.sin((t * Math.PI) / 2) + 0.45 * (1 - (1 - t) ** 3),
  // jatuh: mulai pelan lalu makin cepat
  in3s: (t: number) => 1.6 * t ** 3 - 0.6 * t ** 4
};

type Job = { start: number; dur: number; fn: (e: number, raw: number) => void; ease: Ease; done: () => void };
const jobs = new Set<Job>();
let raf = 0;

function loop(now: number) {
  jobs.forEach((j) => {
    if (!j.start) j.start = now;
    const raw = Math.min(1, (now - j.start) / j.dur);
    j.fn(j.ease(raw), raw);
    if (raw >= 1) {
      jobs.delete(j);
      j.done();
    }
  });
  raf = jobs.size ? requestAnimationFrame(loop) : 0;
}

export function tween(dur: number, fn: (e: number, raw: number) => void, e: Ease = ease.out3) {
  return new Promise<void>((done) => {
    jobs.add({ start: 0, dur, fn, ease: e, done });
    if (!raf) raf = requestAnimationFrame(loop);
  });
}

export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
