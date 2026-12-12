import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { site } from '../content';

/* Foto interaktif:
   - sentuh atau gerakkan kursor: permukaan foto beriak seperti air (WebGL)
   - tarik dan lempar: foto ikut miring sesuai arah lemparan, lalu kembali
   - kursor di atas foto: kartu sedikit miring mengikuti posisi kursor */

const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 res,sc,m;uniform float hv;uniform vec4 r[10];
void main(){vec2 asp=vec2(res.x/res.y,1.);vec2 off=vec2(0.);
for(int i=0;i<10;i++){vec4 q=r[i];if(q.w<=0.)continue;vec2 d=(v-q.xy)*asp;float dist=length(d);float a=q.z;
float front=1.-smoothstep(a*.42-.06,a*.42+.06,dist);
float w=sin(dist*40.-a*10.)*exp(-a*1.6)*exp(-dist*2.4)*q.w*front;off+=normalize(d+1e-5)*w*.03;}
vec2 md=(v-m)*asp;off-=md*hv*.18*exp(-dot(md,md)*14.);
vec2 uv=(v+off-.5)*sc+.5;float s=clamp(length(off)*8.,0.,1.);vec2 sh=off*s*.8;
gl_FragColor=vec4(texture2D(t,uv+sh).r,texture2D(t,uv).g,texture2D(t,uv-sh).b,1.);}`;

function placeholderTexture() {
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 1125;
  const g = c.getContext('2d')!;
  g.fillStyle = '#e4e0d9';
  g.fillRect(0, 0, 900, 1125);
  // garis halus seperti kertas milimeter
  g.strokeStyle = 'rgba(28,27,25,.07)';
  g.lineWidth = 1;
  for (let x = 0; x <= 900; x += 30) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1125); g.stroke(); }
  for (let y = 0; y <= 1125; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(900, y); g.stroke(); }
  const initials = site.name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('');
  g.fillStyle = '#1c1b19';
  g.font = '500 420px "Hanken Grotesk Variable", system-ui, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(initials, 450, 540);
  const gr = g.createLinearGradient(700, 660, 790, 740); gr.addColorStop(0, '#c8400f'); gr.addColorStop(1, '#ffb35c'); g.fillStyle = gr;
  g.beginPath();
  g.arc(745, 700, 26, 0, Math.PI * 2);
  g.fill();
  return c;
}

export type PhotoHandle = { ripple: (x: number, y: number, s: number) => void };

/* Permukaan foto dengan riak WebGL. Gerak tarik-lempar diatur oleh Deck. */
const PhotoSurface = forwardRef<PhotoHandle, { active: boolean }>(function PhotoSurface({ active }, ref) {
  const cv = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ ripple: (x: number, y: number, s: number) => void; hover: (x: number, y: number, on: boolean) => void } | null>(null);
  useImperativeHandle(ref, () => ({ ripple: (x, y, s) => api.current?.ripple(x, y, s) }), []);

  useEffect(() => {
    const c = cv.current!;
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = c.getContext('webgl', { premultipliedAlpha: false, antialias: true });
    } catch {
      gl = null;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let texW = 4, texH = 5, dirty = true, raf = 0, last = performance.now();
    const ripples: { x: number; y: number; a: number; s: number }[] = [];
    const hov = { x: 0.5, y: 0.5, a: 0, ta: 0 };
    let source: HTMLCanvasElement | HTMLImageElement = placeholderTexture();

    if (!gl) {
      // tanpa WebGL: gambar biasa
      const g2 = c.getContext('2d');
      const draw = () => { c.width = source.width; c.height = source.height; g2?.drawImage(source, 0, 0); };
      draw();
      if (site.photo) { const im = new Image(); im.onload = () => { source = im; draw(); }; im.src = site.photo; }
      api.current = { ripple: () => {}, hover: () => {} };
      return;
    }

    const sh = (type: number, src: string) => { const s = gl!.createShader(type)!; gl!.shaderSource(s, src); gl!.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const pl = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(pl);
    gl.vertexAttribPointer(pl, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl!.getUniformLocation(prog, n);
    const uRes = U('res'), uSc = U('sc'), uM = U('m'), uHv = U('hv'), uR = U('r'), uT = U('t');
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const upload = (src: HTMLCanvasElement | HTMLImageElement) => {
      texW = (src as HTMLImageElement).naturalWidth || src.width;
      texH = (src as HTMLImageElement).naturalHeight || src.height;
      gl!.bindTexture(gl!.TEXTURE_2D, tex);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, src);
      dirty = true;
    };
    upload(source);
    document.fonts?.ready.then(() => { if (!site.photo) upload(placeholderTexture()); });
    if (site.photo) { const im = new Image(); im.onload = () => upload(im); im.src = site.photo; }

    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.max(2, Math.round(r.width * d));
      c.height = Math.max(2, Math.round(r.height * d));
      gl!.viewport(0, 0, c.width, c.height);
      dirty = true;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(c);

    const arr = new Float32Array(40);
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      hov.a += (hov.ta - hov.a) * 0.08;
      for (const r of ripples) r.a += dt;
      while (ripples.length && ripples[0].a > 3.5) ripples.shift();
      if (!ripples.length && Math.abs(hov.a - hov.ta) < 0.002 && !dirty) return;
      dirty = false;
      arr.fill(0);
      ripples.slice(-10).forEach((r, i) => arr.set([r.x, r.y, r.a, r.s], i * 4));
      const ca = c.width / c.height, ia = texW / texH;
      gl!.uniform2f(uRes, c.width, c.height);
      gl!.uniform2f(uSc, ia > ca ? ca / ia : 1, ia > ca ? 1 : ia / ca);
      gl!.uniform2f(uM, hov.x, hov.y);
      gl!.uniform1f(uHv, hov.a);
      gl!.uniform4fv(uR, arr);
      gl!.uniform1i(uT, 0);
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(frame);

    api.current = {
      ripple: (x, y, s) => { if (reduce) return; ripples.push({ x, y, a: 0, s }); if (ripples.length > 10) ripples.shift(); },
      hover: (x, y, on) => { hov.x = x; hov.y = y; hov.ta = on && !reduce ? 1 : 0; }
    };
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);

  const lastRip = useRef({ t: 0, x: 0, y: 0 });
  const local = (e: React.PointerEvent) => {
    const r = cv.current!.getBoundingClientRect();
    return { u: (e.clientX - r.left) / r.width, v: 1 - (e.clientY - r.top) / r.height, r };
  };

  return (
    <div
      className="absolute inset-0"
      onPointerDown={(e) => {
        if (!active) return;
        const { u, v } = local(e);
        api.current?.ripple(u, v, 1.5);
      }}
      onPointerMove={(e) => {
        if (!active) return;
        const { u, v, r } = local(e);
        api.current?.hover(u, v, true);
        const L = lastRip.current, now = performance.now();
        if (now - L.t > 60 && Math.hypot((u - L.x) * r.width, (v - L.y) * r.height) > 16) {
          api.current?.ripple(u, v, 0.55);
          lastRip.current = { t: now, x: u, y: v };
        }
      }}
      onPointerLeave={() => api.current?.hover(0.5, 0.5, false)}
    >
      <canvas ref={cv} className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
});

export default PhotoSurface;
