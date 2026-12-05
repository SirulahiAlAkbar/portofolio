import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { Studio, usePrimitiveGeometries, makeMaterial, COLLIDER, PALETTE } from './Objects'
import { Burst } from './Particles'

const { damp } = THREE.MathUtils
const KINDS = ['sphere', 'box', 'torus', 'cone', 'cylinder', 'ico']
const TONES = ['ink', 'cobalt', 'paper', 'ink', 'paper', 'cobalt', 'ink']
const DRAG_HEIGHT = 1.6

// Deterministic pseudo-random so the table looks the same on every visit
const rand = (i, salt = 1) => {
  const x = Math.sin(i * 12.9898 * salt + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function buildBodies(count, bounds) {
  const cols = Math.ceil(Math.sqrt(count * (bounds.x / bounds.z)))
  const rows = Math.ceil(count / cols)
  return Array.from({ length: count }, (_, i) => {
    const kind = KINDS[i % KINDS.length]
    const size = 0.62 + rand(i, 3) * 0.42
    const c = i % cols
    const r = Math.floor(i / cols)
    const home = new THREE.Vector3(
      ((c + 0.5) / cols - 0.5) * bounds.x * 1.6 + (rand(i, 5) - 0.5) * 0.6,
      2 + rand(i, 7) * 4,
      ((r + 0.5) / rows - 0.5) * bounds.z * 1.6 + (rand(i, 9) - 0.5) * 0.6,
    )
    return {
      kind,
      tone: TONES[i % TONES.length],
      size,
      radius: COLLIDER[kind] * size,
      mass: size * size * size,
      home,
      pos: home.clone(),
      vel: new THREE.Vector3(),
      spin: new THREE.Vector3(rand(i, 11) - 0.5, rand(i, 13) - 0.5, rand(i, 17) - 0.5).multiplyScalar(3),
      quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(i, 2) * 6, rand(i, 4) * 6, rand(i, 6) * 6)),
      hover: 0,
      lastImpact: 0,
    }
  })
}

function Sandbox({ controls, touch, mobile, onThrow, onHover, active }) {
  const { camera } = useThree()
  const bounds = useMemo(() => (mobile ? { x: 3.1, z: 4.6 } : { x: 6.4, z: 3.9 }), [mobile])
  const count = mobile ? 10 : 16
  const geos = usePrimitiveGeometries(mobile ? 0.5 : 1)
  const bodies = useMemo(() => buildBodies(count, bounds), [count, bounds])
  const materials = useMemo(() => bodies.map((b) => makeMaterial(b.tone)), [bodies])
  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials])

  const meshes = useRef([])
  const burst = useRef()
  const wave = useRef()
  const sim = useMemo(
    () => ({
      drag: -1,
      hovered: -1,
      dragPoint: new THREE.Vector3(),
      cursor: new THREE.Vector3(),
      cursorActive: false,
      raycaster: new THREE.Raycaster(),
      dragPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -DRAG_HEIGHT),
      floorPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6),
      n: new THREE.Vector3(),
      axis: new THREE.Vector3(),
      dq: new THREE.Quaternion(),
      up: new THREE.Vector3(0, 1, 0),
      waveT: 10,
      intro: 0,
      seen: { shake: controls.current.shake, reset: controls.current.reset },
    }),
    [controls],
  )

  const shockwave = (point, strength = 1) => {
    bodies.forEach((b) => {
      const dx = b.pos.x - point.x
      const dz = b.pos.z - point.z
      const d = Math.hypot(dx, dz)
      if (d > 4.8) return
      const f = (1 - d / 4.8) * 12 * strength
      const inv = d > 0.001 ? 1 / d : 0
      b.vel.x += dx * inv * f
      b.vel.z += dz * inv * f
      b.vel.y += f * 0.85
      b.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(f)
    })
    burst.current?.emit(new THREE.Vector3(point.x, 0.15, point.z), { count: 50, speed: 7, ring: true })
    sim.waveT = 0
    wave.current.position.set(point.x, 0.02, point.z)
  }

  // Release drag anywhere on the page
  useEffect(() => {
    const up = () => {
      if (sim.drag < 0) return
      const b = bodies[sim.drag]
      if (b.vel.length() > 6) onThrow()
      sim.drag = -1
      document.documentElement.classList.remove('is-dragging')
    }
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [bodies, sim, onThrow])

  useFrame((state, delta) => {
    const c = controls.current
    // Buttons in the HTML dock talk to the simulation through counters
    if (c.shake !== sim.seen.shake) {
      sim.seen.shake = c.shake
      bodies.forEach((b) => {
        b.vel.set((Math.random() - 0.5) * 8, 7 + Math.random() * 6, (Math.random() - 0.5) * 8)
        b.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(10)
      })
      burst.current?.emit(new THREE.Vector3(0, 0.3, 0), { count: 70, speed: 9, ring: true })
    }
    if (c.reset !== sim.seen.reset) {
      sim.seen.reset = c.reset
      bodies.forEach((b) => {
        b.pos.copy(b.home)
        b.vel.set(0, 0, 0)
      })
    }

    // Camera: dolly in the first time the section is seen, then parallax
    sim.intro = damp(sim.intro, active ? 1 : sim.intro, 1.6, delta)
    const camBase = mobile ? [0, 11.5, 9] : [0, 9.6, 12.8]
    const zoom = 1 + (1 - sim.intro) * 0.6
    const px = sim.drag < 0 ? state.pointer.x * 1.1 : 0
    const py = sim.drag < 0 ? state.pointer.y * 0.6 : 0
    camera.position.x = damp(camera.position.x, camBase[0] + px, 2.2, delta)
    camera.position.y = damp(camera.position.y, camBase[1] * zoom + py, 2.2, delta)
    camera.position.z = damp(camera.position.z, camBase[2] * zoom, 2.2, delta)
    camera.lookAt(0, mobile ? 0 : -0.6, mobile ? 0.4 : 0)

    // Pointer projected onto the table (for dragging + magnet)
    sim.raycaster.setFromCamera(state.pointer, camera)
    if (sim.drag >= 0) sim.raycaster.ray.intersectPlane(sim.dragPlane, sim.dragPoint)
    if (!touch) sim.cursorActive = !!sim.raycaster.ray.intersectPlane(sim.floorPlane, sim.cursor)

    const dt = Math.min(delta, 1 / 30) / 2
    for (let step = 0; step < 2; step++) integrate(dt, c, state.clock.elapsedTime)

    // Visual sync
    bodies.forEach((b, i) => {
      const m = meshes.current[i]
      if (!m) return
      b.hover = damp(b.hover, sim.hovered === i || sim.drag === i ? 1 : 0, 10, delta)
      m.position.copy(b.pos)
      m.quaternion.copy(b.quat)
      m.scale.setScalar(b.size * (1 + b.hover * 0.16))
      materials[i].emissiveIntensity = b.hover * (b.tone === 'cobalt' ? 0.15 : 0.55)
    })

    sim.waveT += delta
    const w = wave.current
    const k = Math.min(sim.waveT / 0.9, 1)
    w.visible = k < 1
    w.scale.setScalar(0.2 + k * 9)
    w.material.opacity = (1 - k) * 0.6
  })

  function integrate(dt, c, time) {
    const g = c.gravity ? 22 : 0
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i]
      if (i === sim.drag) {
        // Critically-damped follow; velocity is kept so releasing = throwing
        const tx = THREE.MathUtils.clamp(sim.dragPoint.x, -bounds.x, bounds.x)
        const tz = THREE.MathUtils.clamp(sim.dragPoint.z, -bounds.z, bounds.z)
        b.vel.x = (tx - b.pos.x) * 16
        b.vel.y = (DRAG_HEIGHT - b.pos.y) * 16
        b.vel.z = (tz - b.pos.z) * 16
      } else {
        b.vel.y -= g * dt
        if (!c.gravity) {
          // zero-g: drift towards a floating band and slow down
          b.vel.y += (2.4 + Math.sin(time + i) * 0.8 - b.pos.y) * 2.2 * dt
          b.vel.multiplyScalar(1 - 0.9 * dt)
        }
        if (c.magnet && sim.cursorActive) {
          sim.n.copy(sim.cursor).sub(b.pos)
          const d = Math.max(sim.n.length(), 0.6)
          sim.n.multiplyScalar((38 / (d + 1.5)) * dt / d)
          b.vel.add(sim.n)
        }
        b.vel.multiplyScalar(1 - 0.15 * dt)
      }
      b.pos.addScaledVector(b.vel, dt)

      // floor
      const onFloor = b.pos.y <= b.radius + 0.001
      if (b.pos.y < b.radius) {
        b.pos.y = b.radius
        if (b.vel.y < 0) {
          const impact = -b.vel.y
          b.vel.y = impact > 1.2 ? impact * 0.42 : 0
          if (impact > 7 && time - b.lastImpact > 0.25) {
            b.lastImpact = time
            burst.current?.emit(new THREE.Vector3(b.pos.x, 0.1, b.pos.z), { count: 10, speed: impact * 0.35, ring: true })
          }
        }
      }
      // walls + ceiling
      const lim = [bounds.x, 7, bounds.z]
      ;['x', 'y', 'z'].forEach((ax, j) => {
        if (ax === 'y') {
          if (b.pos.y > lim[1]) (b.pos.y = lim[1]), (b.vel.y *= -0.5)
          return
        }
        const L = lim[j] - b.radius
        if (b.pos[ax] > L) (b.pos[ax] = L), (b.vel[ax] *= -0.6)
        if (b.pos[ax] < -L) (b.pos[ax] = -L), (b.vel[ax] *= -0.6)
      })

      // rotation: rolling contact on the floor, free spin in the air
      if (onFloor && c.gravity) {
        b.vel.x *= 1 - 2.6 * dt
        b.vel.z *= 1 - 2.6 * dt
        sim.axis.set(b.vel.z, 0, -b.vel.x)
        const roll = b.kind === 'box' || b.kind === 'cylinder' ? 0.35 : 1
        b.spin.lerp(sim.axis.multiplyScalar(roll / b.radius), 1 - Math.exp(-12 * dt))
      } else {
        b.spin.multiplyScalar(1 - 0.4 * dt)
      }
      const angle = b.spin.length() * dt
      if (angle > 1e-5) {
        sim.dq.setFromAxisAngle(sim.axis.copy(b.spin).normalize(), angle)
        b.quat.premultiply(sim.dq)
      }
    }

    // sphere–sphere collisions with restitution
    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        const a = bodies[i]
        const b = bodies[j]
        sim.n.copy(b.pos).sub(a.pos)
        const dist = sim.n.length()
        const min = a.radius + b.radius
        if (dist >= min || dist < 1e-6) continue
        sim.n.divideScalar(dist)
        const ima = i === sim.drag ? 0 : 1 / a.mass
        const imb = j === sim.drag ? 0 : 1 / b.mass
        const sum = ima + imb || 1
        const overlap = min - dist
        a.pos.addScaledVector(sim.n, (-overlap * ima) / sum)
        b.pos.addScaledVector(sim.n, (overlap * imb) / sum)
        const vr = sim.axis.copy(b.vel).sub(a.vel).dot(sim.n)
        if (vr < 0) {
          const jImp = (-(1 + 0.55) * vr) / sum
          a.vel.addScaledVector(sim.n, -jImp * ima)
          b.vel.addScaledVector(sim.n, jImp * imb)
        }
      }
    }
  }

  const onBodyDown = (i) => (e) => {
    e.stopPropagation()
    const b = bodies[i]
    if (touch) {
      // Touch: a tap kicks the object — no drag that would fight page scroll
      b.vel.set((Math.random() - 0.5) * 5, 10 + Math.random() * 4, (Math.random() - 0.5) * 5)
      b.spin.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(14)
      burst.current?.emit(b.pos, { count: 16, speed: 4 })
      onThrow()
      return
    }
    sim.drag = i
    sim.dragPoint.copy(b.pos)
    document.documentElement.classList.add('is-dragging')
  }

  const setHovered = (i) => {
    sim.hovered = i
    onHover(i >= 0)
  }

  // outline of the play table
  const frame = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-bounds.x, 0.01, -bounds.z),
      new THREE.Vector3(bounds.x, 0.01, -bounds.z),
      new THREE.Vector3(bounds.x, 0.01, bounds.z),
      new THREE.Vector3(-bounds.x, 0.01, bounds.z),
    ])
    return g
  }, [bounds])
  useEffect(() => () => frame.dispose(), [frame])

  return (
    <>
      <mesh
        rotation-x={-Math.PI / 2}
        receiveShadow
        onPointerDown={(e) => {
          if (e.button !== undefined && e.button !== 0) return
          shockwave(e.point)
        }}
      >
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color={PALETTE.floor} roughness={0.95} />
      </mesh>
      <gridHelper args={[40, 40, '#cfc6b4', '#d9d1c1']} position-y={0.005} />
      <lineLoop geometry={frame}>
        <lineBasicMaterial color={PALETTE.ink} />
      </lineLoop>
      {[
        [-bounds.x, -bounds.z],
        [bounds.x, -bounds.z],
        [bounds.x, bounds.z],
        [-bounds.x, bounds.z],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.02, z]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.12, 20]} />
          <meshBasicMaterial color={PALETTE.cobalt} />
        </mesh>
      ))}

      <mesh ref={wave} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.46, 0.5, 64]} />
        <meshBasicMaterial color={PALETTE.cobalt} transparent opacity={0} depthWrite={false} />
      </mesh>

      {bodies.map((b, i) => (
        <mesh
          key={i}
          ref={(el) => (meshes.current[i] = el)}
          geometry={geos[b.kind]}
          material={materials[i]}
          castShadow
          receiveShadow
          onPointerDown={onBodyDown(i)}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHovered(i)
          }}
          onPointerOut={() => sim.hovered === i && setHovered(-1)}
        />
      ))}

      <Burst ref={burst} max={mobile ? 140 : 260} size={mobile ? 60 : 80} gravity={9} />
    </>
  )
}

export default function InteractiveScene({ controls, touch, mobile, active, onThrow, onHover }) {
  const [dpr, setDpr] = useState(mobile ? 1.5 : 1.75)
  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      dpr={dpr}
      camera={{ position: [0, 14, 18], fov: mobile ? 42 : 36 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor(PALETTE.floor)}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(mobile ? 1.5 : 1.75)} flipflops={3} onFallback={() => setDpr(1)} />
      <fog attach="fog" args={[PALETTE.floor, 18, 34]} />
      <Studio shadows shadowSize={mobile ? 512 : 1024} />
      <Sandbox controls={controls} touch={touch} mobile={mobile} active={active} onThrow={onThrow} onHover={onHover} />
    </Canvas>
  )
}
