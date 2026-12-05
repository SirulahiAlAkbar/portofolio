import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { Studio, useBlobMaterial, usePrimitiveGeometries, makeMaterial, PALETTE } from './Objects'
import { DustField, Burst } from './Particles'

const { damp } = THREE.MathUtils

/** Satellites orbiting the blob — each on its own tilted orbit. */
const SATELLITES = [
  { geo: 'box', tone: 'ink', r: 2.55, speed: 0.32, tilt: [0.5, 0, 0.2], phase: 0.2, scale: 0.42 },
  { geo: 'sphere', tone: 'paper', r: 2.9, speed: -0.24, tilt: [-0.3, 0, 0.5], phase: 1.4, scale: 0.5 },
  { geo: 'torus', tone: 'ink', r: 2.35, speed: 0.4, tilt: [0.2, 0, -0.6], phase: 2.6, scale: 0.55 },
  { geo: 'cone', tone: 'cobalt', r: 3.2, speed: 0.18, tilt: [0.9, 0, 0.1], phase: 3.9, scale: 0.42 },
  { geo: 'ico', tone: 'paper', r: 2.7, speed: -0.34, tilt: [-0.8, 0, -0.2], phase: 5.1, scale: 0.4 },
  { geo: 'cylinder', tone: 'ink', r: 3.05, speed: 0.26, tilt: [0.1, 0, 0.9], phase: 0.9, scale: 0.38 },
  { geo: 'sphere', tone: 'cobalt', r: 2.2, speed: -0.46, tilt: [0.6, 0, -0.4], phase: 4.4, scale: 0.28 },
  { geo: 'box', tone: 'paper', r: 3.35, speed: 0.15, tilt: [-0.5, 0, 0.3], phase: 2.1, scale: 0.3 },
]

function HeroRig({ eventTarget, ready, scrollRef, mobile, reduced }) {
  const { camera, gl } = useThree()
  const { material, uniforms } = useBlobMaterial()
  const geos = usePrimitiveGeometries(mobile ? 0.5 : 1)
  const mats = useMemo(() => ({ ink: makeMaterial('ink'), paper: makeMaterial('paper'), cobalt: makeMaterial('cobalt') }), [])
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])

  const group = useRef()
  const blob = useRef()
  const ring = useRef()
  const satRefs = useRef([])
  const burst = useRef()

  // Mutable simulation state — never triggers React renders.
  const sim = useMemo(
    () => ({
      ndc: new THREE.Vector2(),
      smooth: new THREE.Vector2(),
      active: false,
      pointer3: new THREE.Vector3(),
      scale: 0,
      scaleVel: 0,
      pulse: 0,
      sats: SATELLITES.map(() => ({ off: new THREE.Vector3(), vel: new THREE.Vector3(), spin: Math.random() * 6 })),
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      tmp: new THREE.Vector3(),
      tmp2: new THREE.Vector3(),
      q: new THREE.Quaternion(),
      euler: new THREE.Euler(),
    }),
    [],
  )

  const base = mobile ? { x: 0, y: 0.95, s: 0.6 } : { x: 1.85, y: 0.05, s: 1 }

  // Pointer tracking is done on the hero section, so the headline that sits
  // above the canvas never blocks interaction.
  useEffect(() => {
    const el = eventTarget.current
    if (!el) return
    const toNdc = (e) => {
      const rect = gl.domElement.getBoundingClientRect()
      sim.ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1)
    }
    const onMove = (e) => {
      toNdc(e)
      sim.active = true
    }
    const onLeave = () => (sim.active = false)
    const onDown = (e) => {
      if (e.target.closest('a, button')) return
      toNdc(e)
      sim.active = e.pointerType === 'mouse'
      sim.raycaster.setFromCamera(sim.ndc, camera)
      const hit = blob.current && sim.raycaster.intersectObject(blob.current, false)[0]
      if (hit) {
        // Ripple from the exact point that was touched
        const local = blob.current.worldToLocal(hit.point.clone()).normalize()
        uniforms.uPointer.value.copy(local)
        uniforms.uPulseTime.value = 0
        sim.pulse = 1
        burst.current?.emit(hit.point, { count: 60, speed: 6.5 })
        const center = blob.current.getWorldPosition(sim.tmp2)
        sim.sats.forEach((s, i) => {
          const m = satRefs.current[i]
          if (!m) return
          sim.tmp.copy(m.position).sub(center).normalize().multiplyScalar(7 + Math.random() * 4)
          s.vel.add(sim.tmp)
        })
      } else if (sim.raycaster.ray.intersectPlane(sim.plane, sim.tmp)) {
        burst.current?.emit(sim.tmp, { count: 18, speed: 3 })
      }
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onDown)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
    }
  }, [eventTarget, gl, camera, sim, uniforms])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const t = state.clock.elapsedTime
    const speed = reduced ? 0.25 : 1
    uniforms.uTime.value = t * speed

    // Idle choreography when nobody is pointing at the hero
    if (!sim.active) sim.ndc.set(Math.sin(t * 0.4) * 0.45 + (mobile ? 0 : 0.35), Math.cos(t * 0.31) * 0.35)
    sim.smooth.x = damp(sim.smooth.x, sim.ndc.x, 4, dt)
    sim.smooth.y = damp(sim.smooth.y, sim.ndc.y, 4, dt)

    sim.raycaster.setFromCamera(sim.smooth, camera)
    sim.raycaster.ray.intersectPlane(sim.plane, sim.pointer3)

    // Intro: under-damped spring so the blob "lands" with a little wobble
    const target = ready ? 1 : 0
    sim.scaleVel += ((target - sim.scale) * 90 - sim.scaleVel * 9) * dt
    sim.scale += sim.scaleVel * dt

    const scroll = scrollRef.current
    const g = group.current
    g.position.x = damp(g.position.x, base.x + (sim.pointer3.x - base.x) * 0.06, 3, dt)
    g.position.y = damp(g.position.y, base.y + (sim.pointer3.y - base.y) * 0.06 + scroll * 2.4, 3, dt)
    g.scale.setScalar(Math.max(0.0001, sim.scale * base.s * (1 - scroll * 0.25)))
    g.rotation.z = scroll * 0.6

    const b = blob.current
    b.rotation.y = damp(b.rotation.y, sim.smooth.x * 0.7 + t * 0.12 * speed, 3, dt)
    b.rotation.x = damp(b.rotation.x, -sim.smooth.y * 0.5, 3, dt)

    // Pointer direction in blob-local space drives the magnetic bulge
    const center = b.getWorldPosition(sim.tmp2)
    sim.tmp.copy(sim.pointer3).sub(center)
    const dist = sim.tmp.length()
    if (sim.pulse < 0.05) {
      sim.tmp.z += 1.8
      sim.tmp.normalize().applyQuaternion(sim.q.copy(b.getWorldQuaternion(sim.q)).invert())
      uniforms.uPointer.value.lerp(sim.tmp, 1 - Math.exp(-6 * dt)).normalize()
    }
    const pullTarget = sim.active ? THREE.MathUtils.clamp(1.6 - dist / 2.4, 0.25, 1) : 0.4
    uniforms.uPull.value = damp(uniforms.uPull.value, pullTarget, 3, dt)
    sim.pulse = damp(sim.pulse, 0, 1.4, dt)
    uniforms.uPulse.value = sim.pulse
    uniforms.uPulseTime.value += dt

    ring.current.rotation.z += dt * 0.15 * speed

    // Satellites: orbit + spring offset + repulsion away from the pointer
    SATELLITES.forEach((cfg, i) => {
      const m = satRefs.current[i]
      if (!m) return
      const s = sim.sats[i]
      const a = cfg.phase + t * cfg.speed * speed
      sim.tmp.set(Math.cos(a) * cfg.r, 0, Math.sin(a) * cfg.r)
      sim.tmp.applyEuler(sim.euler.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]))
      const orbit = sim.tmp

      // world position estimate for repulsion
      const wx = g.position.x + (orbit.x + s.off.x) * g.scale.x
      const wy = g.position.y + (orbit.y + s.off.y) * g.scale.x
      const dx = wx - sim.pointer3.x
      const dy = wy - sim.pointer3.y
      const d = Math.hypot(dx, dy)
      if (sim.active && d < 1.7 && d > 0.001) {
        const f = (1.7 - d) * 34
        s.vel.x += (dx / d) * f * dt
        s.vel.y += (dy / d) * f * dt
      }
      // spring back home
      s.vel.x += (-s.off.x * 18 - s.vel.x * 4.2) * dt
      s.vel.y += (-s.off.y * 18 - s.vel.y * 4.2) * dt
      s.vel.z += (-s.off.z * 18 - s.vel.z * 4.2) * dt
      s.off.addScaledVector(s.vel, dt)
      s.spin += dt * (0.6 + s.vel.length() * 0.6)

      m.position.copy(orbit).add(s.off)
      m.rotation.set(s.spin * 0.7, s.spin, s.spin * 0.3)
      const front = orbit.z > 0 ? 1 : 0.85
      m.scale.setScalar(cfg.scale * front)
    })

    // Gentle camera parallax
    camera.position.x = damp(camera.position.x, sim.smooth.x * 0.35, 2.5, dt)
    camera.position.y = damp(camera.position.y, sim.smooth.y * 0.25, 2.5, dt)
    camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <group ref={group} scale={0.0001}>
        <mesh ref={blob} material={material}>
          <icosahedronGeometry args={[1.32, mobile ? 28 : 48]} />
        </mesh>
        <mesh ref={ring} rotation={[1.2, 0.3, 0]}>
          <torusGeometry args={[2.35, 0.008, 6, 160]} />
          <meshBasicMaterial color={PALETTE.ink} transparent opacity={0.55} />
        </mesh>
        <mesh rotation={[1.35, -0.35, 0]}>
          <torusGeometry args={[3.05, 0.005, 6, 180]} />
          <meshBasicMaterial color={PALETTE.ink} transparent opacity={0.25} />
        </mesh>
        {SATELLITES.map((cfg, i) => (
          <mesh
            key={i}
            ref={(el) => (satRefs.current[i] = el)}
            geometry={geos[cfg.geo]}
            material={mats[cfg.tone]}
          />
        ))}
      </group>
      <Burst ref={burst} max={mobile ? 120 : 220} size={mobile ? 55 : 70} gravity={3} />
    </>
  )
}

export default function HeroScene({ eventTarget, ready, active, scrollRef, mobile, reduced }) {
  const dprMax = mobile ? 1.5 : 1.8
  const [dpr, setDpr] = useState(dprMax)
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 0, 8.5], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(dprMax)}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <Studio />
      <HeroRig eventTarget={eventTarget} ready={ready} scrollRef={scrollRef} mobile={mobile} reduced={reduced} />
      <DustField count={mobile ? 160 : 420} spread={mobile ? [7, 12, 6] : [16, 9, 8]} size={mobile ? 30 : 38} />
      {!mobile && (
        <ContactShadows position={[0, -2.6, 0]} opacity={0.22} scale={14} blur={2.6} far={5} resolution={256} color={PALETTE.ink} />
      )}
    </Canvas>
  )
}
