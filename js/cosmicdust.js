/*
 * Cosmic dust for the hero, in two layers:
 * - a nebula: detailed noise is baked once into a tiling texture, one tile per frame so the page never stalls.
 *   Live, a few reads of it at three depths make the cloud, and the Sun lights it from inside: sides that
 *   face the Sun catch a bright rim, thick parts fall into shadow, dark dust threads cross it
 * - grains: fine dust on two loose spiral arms, turned in the vertex shader, inner ones faster. Gold near the Sun,
 *   teal and violet further out. They part around the pointer and are thrown out of the Sun in the intro.
 *   A few far stars with four fine rays stand behind them
 * Both fade toward the copy and the lower edge, so the hero ends in the plain page colour.
 */
import * as THREE from 'three';

const quadVert = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }';

// red: billows, green: a second field for colour and shape, blue: fine filaments, alpha: dark threads
function createBake(renderer, size, tiles) {
  const rt = new THREE.WebGLRenderTarget(size, size, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: false, depthBuffer: false });
  rt.scissorTest = true;
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, vertexShader: quadVert,
    fragmentShader: `varying vec2 vUv;
      float h(vec2 p, float per, float s){ p = floor(mod(p + 0.5, per)); vec3 q = fract(vec3(p.xyx) * 0.1031 + s * 0.137); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float n(vec2 p, float per, float s){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
        return mix(mix(h(i, per, s), h(i + vec2(1, 0), per, s), f.x), mix(h(i + vec2(0, 1), per, s), h(i + vec2(1, 1), per, s), f.x), f.y); }
      float low(vec2 uv, float per, float s){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * n(uv * per, per, s); per *= 2.0; a *= 0.5; s += 1.0; } return v / 0.9375; }
      float fbm(vec2 uv, float per, float s){ float v = 0.0, a = 0.5, t = 0.0; for (int i = 0; i < 8; i++) { v += a * n(uv * per, per, s); t += a; per *= 2.0; a *= 0.54; s += 1.0; } return v / t; }
      float ridge(vec2 uv, float per, float s){ float v = 0.0, a = 0.5, t = 0.0, w = 1.0;
        for (int i = 0; i < 7; i++) { float r = 1.0 - abs(n(uv * per, per, s) * 2.0 - 1.0); r *= r; v += a * r * w; t += a; w = clamp(r * 1.6, 0.0, 1.0); per *= 2.0; a *= 0.58; s += 1.0; } return v / t; }
      void main(){
        vec2 w = vec2(low(vUv, 4.0, 1.0), low(vUv, 4.0, 9.0)) - 0.5;      // noise warped by noise gives the curled, smoky look
        vec2 w2 = vec2(low(vUv + w * 0.35, 5.0, 21.0), low(vUv + w * 0.35, 5.0, 33.0)) - 0.5;
        float r = fbm(vUv + w2 * 0.45, 4.0, 45.0), g = fbm(vUv + w * 0.5, 4.0, 57.0);
        gl_FragColor = vec4((vec2(r, g) - 0.5) * 2.0 + 0.5, ridge(vUv + w2 * 0.32, 6.0, 69.0), ridge(vUv + w * 0.4 + 0.37, 4.0, 83.0));
      }`,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  quad.frustumCulled = false;
  const scene = new THREE.Scene(), cam = new THREE.Camera(), side = size / tiles;
  scene.add(quad);
  let k = 0;
  return {
    texture: rt.texture,
    progress: () => k / (tiles * tiles),
    // bakes the next tile; true once the whole texture is there
    step() {
      if (k >= tiles * tiles) return true;
      rt.scissor.set((k % tiles) * side, Math.floor(k / tiles) * side, side, side);
      rt.texture.generateMipmaps = k === tiles * tiles - 1;          // smaller copies once, after the last tile
      renderer.setRenderTarget(rt); renderer.render(scene, cam); renderer.setRenderTarget(null);
      k++;
      if (k < tiles * tiles) return false;
      mat.dispose(); quad.geometry.dispose();
      return true;
    },
  };
}

export function createCosmicDust({ renderer, reduce }) {
  const small = innerWidth < 700;
  const baked = createBake(renderer, small ? 1024 : 2048, small ? 4 : 8);   // tiles must divide the size evenly, or gaps show up as cracks
  const U = {
    map: { value: baked.texture }, ready: { value: 0 }, time: { value: 0 }, aspect: { value: 1.7 }, narrow: { value: 0 }, sun: { value: new THREE.Vector2(0.4, 0) },
    shift: { value: new THREE.Vector2() }, grow: { value: reduce ? 1 : 0 }, fade: { value: 1 }, dark: { value: 1 },
    pointer: { value: new THREE.Vector3(0, 0, 0) }, px: { value: 800 }, dpr: { value: 1 },
    cA: { value: new THREE.Color() }, cB: { value: new THREE.Color() }, cC: { value: new THREE.Color() }, cD: { value: new THREE.Color() },
  };
  const group = new THREE.Group();

  const nebula = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: U, blending: THREE.NoBlending, depthTest: false, depthWrite: false, vertexShader: quadVert,
    fragmentShader: `uniform sampler2D map; uniform float ready, time, aspect, narrow, grow, fade, dark; uniform vec2 sun, shift; uniform vec3 cA, cB, cC, cD; varying vec2 vUv;
      vec4 far, mid;
      // cloud thickness: large billows, broken up by a nearer layer
      float cloud(vec2 q){
        far = texture2D(map, q * vec2(0.13, 0.19) + shift * 0.01 + vec2(time * 0.0014, 0.13));
        mid = texture2D(map, q * vec2(0.31, 0.42) + (far.rg - 0.5) * 0.09 + shift * 0.024 + vec2(-time * 0.002, time * 0.0009));
        return far.r * 0.58 + mid.r * 0.34 + mid.b * 0.2;
      }
      void main(){
        vec2 p = (vUv * 2.0 - 1.0 - sun) * vec2(aspect, 1.0);                // the Sun is the origin
        const float ang = 0.42; mat2 rot = mat2(cos(ang), -sin(ang), sin(ang), cos(ang));
        vec2 q = rot * p;
        float r = length(p);
        vec2 toSun = rot * (-p / (r + 0.05));
        float c1 = cloud(q + toSun * 0.055), c2 = cloud(q + toSun * 0.016), c0 = cloud(q);
        vec4 fine = texture2D(map, q * vec2(0.86, 1.1) + (mid.rg - 0.5) * 0.06 + shift * 0.05 + vec2(time * 0.0026, -time * 0.0012));
        c0 += (fine.b - 0.35) * 0.16 + (fine.r - 0.5) * 0.07;
        float band = exp(-pow((q.y + (far.g - 0.5) * 0.8) / mix(0.6, 0.85, narrow), 2.0));
        float d = smoothstep(0.4, 0.94, c0) * band;
        // light from the Sun: a rim where the cloud thins toward it, shade behind thick parts
        float rim = clamp((c0 - c2) * 3.4 + (c0 - c1) * 1.5, -0.6, 1.4);
        float light = (0.5 + rim) * (0.72 + 0.75 * exp(-r * 1.6));
        float threads = smoothstep(0.34, 0.72, mid.a) * smoothstep(0.25, 0.7, fine.a * 0.6 + far.g * 0.5);
        float veins = pow(smoothstep(0.3, 0.85, mid.b * 0.55 + fine.b * 0.55), 2.2);

        float hue = smoothstep(0.28, 0.72, far.g * 0.6 + mid.g * 0.4);
        vec3 col = mix(cA, cB, hue);
        col = mix(col, cD, smoothstep(0.5, 0.85, mid.g) * 0.75);
        col = mix(col, cC, clamp(exp(-r * r * 6.5) * 0.95 + max(rim, 0.0) * 0.3 * exp(-r * 1.6), 0.0, 1.0));
        vec3 glow = col * max(light, 0.08) + mix(col, vec3(1.0, 0.95, 0.88), 0.55) * veins * (0.42 + 0.4 * exp(-r * 1.3));
        glow = max(glow * (1.0 - threads * 0.72), 0.0) * 4.0;
        glow /= 1.0 + 0.8 * max(glow.r, max(glow.g, glow.b));            // soft shoulder: bright parts keep their colour instead of clipping to flat grey
        vec3 ink = col * mix(1.08, 0.72, clamp(rim * 0.5 + threads * 0.6, 0.0, 1.0));      // on the pale page the cloud is pigment, not light

        // quiet behind the copy, gone before the lower edge, spreading out from the Sun during the intro
        float copy = mix(mix(0.14, 1.0, smoothstep(0.24, 0.56, vUv.x)), mix(0.1, 1.0, smoothstep(0.4, 0.62, vUv.y)), narrow);
        float edge = smoothstep(0.0, 0.32, vUv.y) * smoothstep(1.08, 0.8, vUv.y * 0.95);
        float k = copy * edge * smoothstep(0.0, 0.8, grow * 3.6 - r) * fade * ready;
        gl_FragColor = dark > 0.5
          ? vec4(glow, clamp(d * k, 0.0, 1.0))
          : vec4(ink, clamp((d * (0.5 + max(rim, 0.0) * 0.2 + threads * 0.22) + veins * band * 0.16) * k, 0.0, 0.7));
      }`,
  }));
  nebula.frustumCulled = false;
  // the cloud is soft, so it is drawn at 1x into its own target while grains, stars and planets stay at full resolution
  const cloudScene = new THREE.Scene(), cloudCam = new THREE.Camera();
  cloudScene.add(nebula);
  const cloudRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const sheet = new THREE.Mesh(nebula.geometry, new THREE.ShaderMaterial({
    uniforms: { map: { value: cloudRT.texture } }, transparent: true, depthWrite: false, vertexShader: quadVert,   // sits on the far plane, so planets cover it
    fragmentShader: `uniform sampler2D map; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(map, vUv);
        float grain = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 120.0;   // hides banding
        gl_FragColor = vec4(max(c.rgb + grain, 0.0), c.a);
      }`,
  }));
  sheet.frustumCulled = false; sheet.renderOrder = -10;
  group.add(sheet);

  // far stars with rays, fixed to the screen, sprinkled evenly
  const FAR = small ? 16 : 34;
  const fp = new Float32Array(FAR * 3), fl = new Float32Array(FAR * 3);
  for (let i = 0; i < FAR; i++) {
    fp.set([((i * 0.618034 + 0.13) % 1) * 2 - 1, Math.random() * 1.75 - 0.75, 0], i * 3);
    fl.set([12 + Math.random() ** 2.4 * 34, Math.random(), Math.random() * 10], i * 3);
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('aLook', new THREE.BufferAttribute(fl, 3));
  const flares = new THREE.Points(fg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aLook; uniform float time, grow, narrow, dpr; uniform vec2 shift; varying float vA; varying float vT; varying float vS;
      void main(){
        vec2 p = position.xy + shift * vec2(-0.008, -0.012);
        float quiet = mix(smoothstep(-0.42, -0.1, p.x), smoothstep(-0.2, 0.1, p.y), narrow);      // none on the copy
        vS = aLook.x * dpr * mix(1.0, 0.75, narrow); vT = aLook.y;
        vA = quiet * grow * (0.75 + 0.25 * sin(time * (0.6 + vT) + aLook.z * 6.283));
        gl_Position = vec4(p, 0.999, 1.0); gl_PointSize = vS;
      }`,
    fragmentShader: `uniform vec3 cA, cC; uniform float fade, dark; varying float vA; varying float vT; varying float vS;
      void main(){
        vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p), w = max(0.026, 1.5 / vS);
        float rays = exp(-abs(p.y) / w) * pow(max(1.0 - abs(p.x), 0.0), 2.6) + exp(-abs(p.x) / w) * pow(max(1.0 - abs(p.y), 0.0), 2.6);
        float a = smoothstep(0.12, 0.04, r) + 0.35 * exp(-r * 7.5) * smoothstep(1.0, 0.6, r) + rays * 0.8;
        vec3 col = vT < 0.6 ? cA : cC;
        gl_FragColor = vec4(mix(col, vec3(1.0), dark * 0.72), min(a, 1.0) * vA * fade * mix(0.7, 1.0, dark));
      }`,
  }));
  flares.frustumCulled = false; flares.renderOrder = -9;
  group.add(flares);

  const N = small ? 3200 : 9000;
  const pos = new Float32Array(N * 3), look = new Float32Array(N * 3);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  for (let i = 0; i < N; i++) {
    const loose = Math.random() < 0.22, r = 1.35 + Math.random() ** 0.85 * 13;
    // dust gathers in clumps along two arms and thins out around them
    const clump = Math.sin(r * 2.6 + (i % 2) * 2) * 0.16, near = Math.random() < 0.6 ? 0.32 : 0.85;
    const ang = loose ? Math.random() * 6.283 : Math.log(r) * 2.1 + (i % 2) * Math.PI + clump + gauss() * near;
    pos.set([r, ang, gauss() * (0.16 + r * 0.1) * (loose ? 1.8 : 1)], i * 3);
    const kind = Math.random();
    look.set([kind < 0.004 ? 4.5 + Math.random() * 3 : kind < 0.09 ? 1.7 + Math.random() * 1.1 : 0.45 + Math.random() ** 2 * 0.8, Math.random(), Math.random()], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aLook', new THREE.BufferAttribute(look, 3));
  const grains = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aLook; uniform float time, grow, px, aspect, narrow, dark; uniform vec3 pointer, cA, cB, cC; varying float vA; varying vec3 vC; varying float vSoft; varying float vPx;
      void main(){
        float R = position.x, r = R * mix(0.05, 1.0, grow), a = position.y - time * 0.16 / pow(R, 0.9) - (1.0 - grow) * 2.4;
        vec3 p = vec3(cos(a) * r, position.z * grow + sin(time * 0.22 + aLook.z * 6.283) * 0.12, sin(a) * r);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vec2 at = gl_Position.xy / gl_Position.w;
        // grains part around the pointer
        vec2 away = (at - pointer.xy) * vec2(aspect, 1.0);
        float l = length(away) + 1e-4, push = exp(-l * l * 14.0) * pointer.z;
        gl_Position.xy += away / l * push * 0.13 / vec2(aspect, 1.0) * gl_Position.w;
        float depth = -mv.z, size = aLook.x * px * 0.05 / depth;
        vPx = clamp(size, 1.3, 26.0); gl_PointSize = vPx;
        vSoft = smoothstep(3.2, 4.4, aLook.x);                                  // the few near ones are out of focus
        vC = mix(mix(cC, cA, smoothstep(2.0, 5.5, R + aLook.y * 1.5)), cB, smoothstep(6.0, 11.0, R + aLook.y * 5.0));
        vC = mix(vC, vec3(1.0), dark * (0.25 + 0.45 * smoothstep(4.0, 1.4, R) + push * 0.5));
        float quiet = mix(mix(0.3, 1.0, smoothstep(-0.5, -0.05, at.x)), mix(0.3, 1.0, smoothstep(-0.25, 0.1, at.y)), narrow);
        vA = smoothstep(1.5, 5.0, depth) * smoothstep(14.6, 9.0, R) * (0.4 + 0.6 * aLook.z) * smoothstep(0.0, 0.25, grow) * quiet
           * min(1.0, 0.45 + size / 2.6) * (0.75 + 1.1 * exp(-R * 0.28));
      }`,
    fragmentShader: `uniform float fade, dark; varying float vA; varying vec3 vC; varying float vSoft; varying float vPx;
      void main(){
        float r = length(gl_PointCoord * 2.0 - 1.0), aa = 2.0 / vPx;
        float crisp = smoothstep(0.55 + aa * 0.5, 0.55 - aa * 0.5, r) + exp(-r * r * 6.0) * 0.45;
        float bokeh = smoothstep(1.0, 0.35, r) * 0.2;
        float a = mix(crisp * smoothstep(1.0, 0.8, r), bokeh, vSoft);
        gl_FragColor = vec4(vC, min(a, 1.0) * min(vA, 1.0) * fade * mix(0.82, 1.15, dark));
      }`,
  }));
  grains.frustumCulled = false; grains.renderOrder = -5;

  let done = false;
  return {
    nebula: group, grains, grow: U.grow, progress: baked.progress,
    update({ dt, width, height, narrow, lean, on, yaw, scroll, focus, sun }) {
      if (!done) done = baked.step();
      else if (U.ready.value < 1) U.ready.value = reduce ? 1 : Math.min(1, U.ready.value + Math.max(dt, 0.008) * 1.2);
      if (!reduce) U.time.value += dt;
      U.aspect.value = width / height; U.narrow.value = narrow ? 1 : 0;
      U.dpr.value = renderer.getPixelRatio(); U.px.value = height * U.dpr.value;
      U.sun.value.set(sun.x, sun.y);
      U.fade.value = 1 - focus * 0.55;
      const w = U.pointer.value, k = Math.min(1, dt * 7);
      w.x += (lean.x - w.x) * k; w.y += (lean.y - w.y) * k;
      w.z += ((on && !reduce ? 1 : 0) - w.z) * Math.min(1, dt * 4);
      U.shift.value.set(-w.x - yaw * 2, -w.y - scroll * 5);
      if (U.ready.value > 0) {
        if (cloudRT.width !== width || cloudRT.height !== height) cloudRT.setSize(width, height);
        renderer.setRenderTarget(cloudRT); renderer.render(cloudScene, cloudCam); renderer.setRenderTarget(null);
      }
    },
    setTheme(dark) {
      const set = (u, d, l) => u.value.setStyle(dark ? d : l, THREE.LinearSRGBColorSpace);
      U.dark.value = dark ? 1 : 0;
      set(U.cA, '#1fa89a', '#3f8c7e'); set(U.cB, '#6a4fc4', '#8a6cb0'); set(U.cC, '#ffb066', '#c9943c'); set(U.cD, '#d0568c', '#c47f94');
      [sheet, flares, grains].forEach((m) => { m.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; m.material.needsUpdate = true; });
    },
  };
}
