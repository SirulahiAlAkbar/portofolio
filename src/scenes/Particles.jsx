import { useEffect, useImperativeHandle, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const pointVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aScale;
  attribute float aTone;
  attribute float aLife;
  varying float vTone;
  varying float vLife;
  void main() {
    vec3 p = position;
    #ifdef DRIFT
      p.y += sin(uTime * 0.35 + aScale * 12.0) * 0.18;
      p.x += cos(uTime * 0.25 + aScale * 7.0) * 0.12;
    #endif
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uPixelRatio * aLife * (1.0 / -mv.z);
    vTone = aTone;
    vLife = aLife;
  }
`

const pointFragment = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uCobalt;
  uniform float uOpacity;
  varying float vTone;
  varying float vLife;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.32, d);
    if (a < 0.01) discard;
    vec3 c = mix(uInk, uCobalt, step(0.5, vTone));
    gl_FragColor = vec4(c, a * uOpacity * clamp(vLife, 0.0, 1.0));
  }
`

function usePointMaterial({ size, opacity, drift }) {
  const dpr = useThree((s) => s.viewport.dpr)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pointVertex,
        fragmentShader: pointFragment,
        defines: drift ? { DRIFT: '' } : {},
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: size },
          uPixelRatio: { value: 1 },
          uOpacity: { value: opacity },
          uInk: { value: new THREE.Color('#0f1424') },
          uCobalt: { value: new THREE.Color('#1a56d6') },
        },
      }),
    [size, opacity, drift],
  )
  useEffect(() => {
    material.uniforms.uPixelRatio.value = Math.min(dpr, 2)
  }, [dpr, material])
  useEffect(() => () => material.dispose(), [material])
  return material
}

/** Slowly drifting dust that gives the hero depth. */
export function DustField({ count = 400, spread = [14, 8, 8], size = 40, opacity = 0.55 }) {
  const material = usePointMaterial({ size, opacity, drift: true })
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const scale = new Float32Array(count)
    const tone = new Float32Array(count)
    const life = new Float32Array(count).fill(1)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread[0]
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1]
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2] - 1
      scale[i] = 0.25 + Math.random() * 0.9
      tone[i] = Math.random() < 0.14 ? 1 : 0
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1))
    g.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    g.setAttribute('aLife', new THREE.BufferAttribute(life, 1))
    return g
  }, [count, spread])
  useEffect(() => () => geometry.dispose(), [geometry])

  const ref = useRef()
  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime
    if (ref.current) {
      ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, state.pointer.x * 0.08, 2, 1 / 60)
      ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -state.pointer.y * 0.05, 2, 1 / 60)
    }
  })

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />
}

/**
 * Pooled particle bursts. Call ref.current.emit(position, options) from
 * anywhere — no React state, no allocations per frame.
 */
export function Burst({ ref, max = 220, size = 70, gravity = 6 }) {
  const material = usePointMaterial({ size, opacity: 1, drift: false })
  const state = useMemo(
    () => ({
      pos: new Float32Array(max * 3),
      vel: new Float32Array(max * 3),
      life: new Float32Array(max),
      decay: new Float32Array(max),
      cursor: 0,
      alive: 0,
    }),
    [max],
  )

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const scale = new Float32Array(max)
    const tone = new Float32Array(max)
    for (let i = 0; i < max; i++) {
      scale[i] = 0.35 + Math.random() * 0.8
      tone[i] = Math.random() < 0.65 ? 1 : 0
    }
    g.setAttribute('position', new THREE.BufferAttribute(state.pos, 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aLife', new THREE.BufferAttribute(state.life, 1).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aScale', new THREE.BufferAttribute(scale, 1))
    g.setAttribute('aTone', new THREE.BufferAttribute(tone, 1))
    return g
  }, [max, state])
  useEffect(() => () => geometry.dispose(), [geometry])

  useImperativeHandle(
    ref,
    () => ({
      /** ring: emit horizontally in a circle (shockwaves); otherwise a sphere. */
      emit(origin, { count = 40, speed = 5, ring = false, up = 0 } = {}) {
        for (let n = 0; n < count; n++) {
          const i = state.cursor
          state.cursor = (state.cursor + 1) % max
          const a = Math.random() * Math.PI * 2
          let dx, dy, dz
          if (ring) {
            dx = Math.cos(a)
            dz = Math.sin(a)
            dy = 0.15 + Math.random() * 0.5
          } else {
            const u = Math.random() * 2 - 1
            const r = Math.sqrt(1 - u * u)
            dx = r * Math.cos(a)
            dy = u
            dz = r * Math.sin(a)
          }
          const s = speed * (0.45 + Math.random() * 0.75)
          state.pos[i * 3] = origin.x
          state.pos[i * 3 + 1] = origin.y
          state.pos[i * 3 + 2] = origin.z
          state.vel[i * 3] = dx * s
          state.vel[i * 3 + 1] = dy * s + up
          state.vel[i * 3 + 2] = dz * s
          state.life[i] = 1
          state.decay[i] = 0.7 + Math.random() * 0.9
        }
        state.alive = max
      },
    }),
    [max, state],
  )

  useFrame((_, delta) => {
    if (!state.alive) return
    const dt = Math.min(delta, 1 / 30)
    let alive = 0
    for (let i = 0; i < max; i++) {
      if (state.life[i] <= 0) continue
      alive++
      const k = i * 3
      state.vel[k] *= 1 - 2.2 * dt
      state.vel[k + 1] = state.vel[k + 1] * (1 - 2.2 * dt) - gravity * dt
      state.vel[k + 2] *= 1 - 2.2 * dt
      state.pos[k] += state.vel[k] * dt
      state.pos[k + 1] += state.vel[k + 1] * dt
      state.pos[k + 2] += state.vel[k + 2] * dt
      state.life[i] = Math.max(0, state.life[i] - dt * state.decay[i])
    }
    state.alive = alive
    geometry.attributes.position.needsUpdate = true
    geometry.attributes.aLife.needsUpdate = true
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
