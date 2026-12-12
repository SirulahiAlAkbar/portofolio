import React, { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

/* Model 3D sensor ultrasonik HC-SR04 di atas servo. Sensornya menoleh
   mengikuti kursor (atau jari), dan menyapu sendiri saat dibiarkan. */

const ORANGE = '#ff4f00';
const PAPER = '#f3f1ed';

function Rig({ readout, reduce }: { readout: RefObject<HTMLSpanElement>; reduce: boolean }) {
  const pan = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Mesh[]>([]);
  const beam = useRef<THREE.MeshBasicMaterial>(null);
  const last = useRef({ x: 0, y: 0, t: -10, yaw: 0, pitch: 0, shown: -1 });

  useFrame((state, dt) => {
    const L = last.current;
    const t = state.clock.elapsedTime;
    const p = state.pointer;
    if (Math.abs(p.x - L.x) + Math.abs(p.y - L.y) > 0.002) {
      L.t = t;
      L.x = p.x;
      L.y = p.y;
    }
    const idle = t - L.t > 2.5;
    const ty = reduce ? 0.35 : idle ? Math.sin(t * 0.6) * 1.0 : THREE.MathUtils.clamp(p.x * 1.15, -1.3, 1.3);
    const tp = reduce ? 0 : idle ? Math.sin(t * 0.9) * 0.08 : THREE.MathUtils.clamp(p.y * 0.4, -0.35, 0.45);
    const k = 1 - Math.pow(0.0025, dt);
    L.yaw += (ty - L.yaw) * k;
    L.pitch += (tp - L.pitch) * k;
    if (pan.current) pan.current.rotation.y = L.yaw;
    if (tilt.current) tilt.current.rotation.x = -L.pitch;
    rings.current.forEach((m, i) => {
      const u = reduce ? 0.4 + i * 0.2 : (t * 0.55 + i / 3) % 1;
      m.position.z = 0.35 + u * 3.6;
      const s = 0.25 + u * 1.25;
      m.scale.set(s, s, s);
      (m.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.8;
    });
    if (beam.current) beam.current.opacity = 0.09 + Math.sin(t * 3) * 0.025;
    const deg = Math.round(90 - THREE.MathUtils.radToDeg(L.yaw));
    if (readout.current && deg !== L.shown) {
      L.shown = deg;
      readout.current.textContent = `${THREE.MathUtils.clamp(deg, 0, 180)}°`;
    }
  });

  const grid = useMemo(() => {
    const g = new THREE.PolarGridHelper(4.2, 12, 5, 72, '#4a463f', '#34312c');
    g.position.y = -1.62;
    return g;
  }, []);

  const metal = <meshStandardMaterial color="#c8c6c1" metalness={0.85} roughness={0.28} />;
  return (
    <group position={[0, 0.25, 0]} scale={1.12}>
      <primitive object={grid} />
      {/* servo */}
      <RoundedBox args={[1.25, 1.0, 0.72]} radius={0.07} position={[0, -1.1, 0]}>
        <meshStandardMaterial color={ORANGE} roughness={0.55} />
      </RoundedBox>
      <mesh position={[0, -0.86, 0]}>
        <boxGeometry args={[1.85, 0.08, 0.72]} />
        <meshStandardMaterial color="#d84a0c" roughness={0.6} />
      </mesh>
      <mesh position={[0.28, -0.52, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.22, 24]} />
        {metal}
      </mesh>
      {/* bagian yang berputar */}
      <group ref={pan} position={[0.28, -0.4, 0]}>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.06, 32]} />
          <meshStandardMaterial color={PAPER} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.42, -0.14]}>
          <boxGeometry args={[0.5, 0.8, 0.07]} />
          <meshStandardMaterial color="#3b3833" roughness={0.6} />
        </mesh>
        <group ref={tilt} position={[0, 0.72, 0]}>
          <RoundedBox args={[2.05, 0.92, 0.1]} radius={0.035}>
            <meshStandardMaterial color={PAPER} roughness={0.7} />
          </RoundedBox>
          {[-0.56, 0.56].map((x) => (
            <group key={x} position={[x, -0.02, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.34, 0.34, 0.32, 40]} />
                {metal}
              </mesh>
              <mesh position={[0, 0.165, 0]}>
                <cylinderGeometry args={[0.29, 0.29, 0.02, 40]} />
                <meshStandardMaterial color="#26241f" roughness={0.9} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.3, 0.09]}>
            <boxGeometry args={[0.34, 0.12, 0.1]} />
            {metal}
          </mesh>
          {[-0.24, -0.08, 0.08, 0.24].map((x) => (
            <mesh key={x} position={[x, -0.55, 0]}>
              <boxGeometry args={[0.05, 0.22, 0.05]} />
              <meshStandardMaterial color="#d8b25a" metalness={0.7} roughness={0.35} />
            </mesh>
          ))}
          {/* sorotan gelombang */}
          <mesh position={[0, 0, 2.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <coneGeometry args={[1.1, 4, 48, 1, true]} />
            <meshBasicMaterial ref={beam} color={ORANGE} transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} ref={(m) => m && (rings.current[i] = m)}>
              <ringGeometry args={[0.86, 0.92, 64]} />
              <meshBasicMaterial color={ORANGE} transparent opacity={0.6} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    return this.state.err ? this.props.fallback : this.props.children;
  }
}

function Fallback() {
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full p-10 text-paper" aria-hidden="true">
      <path className="s" d="M20 200A140 140 0 0 1 300 200ZM70 200A90 90 0 0 1 250 200M120 200A40 40 0 0 1 200 200" strokeWidth={2} opacity={0.4} />
      <line className="s sweep" x1="160" y1="200" x2="160" y2="66" strokeWidth={4} stroke="#ff4f00" />
    </svg>
  );
}

export default function RadarModel({ source, readout }: { source: RefObject<HTMLElement>; readout: RefObject<HTMLSpanElement> }) {
  const box = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [ok] = useState(() => {
    try {
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl2') || c.getContext('webgl'));
    } catch {
      return false;
    }
  });
  const reduce = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const small = useMemo(() => window.innerWidth < 1024, []);

  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(box.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className="h-full w-full">
      {ok ? (
        <Boundary fallback={<Fallback />}>
          <Canvas
            dpr={[1, small ? 1.5 : 1.8]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ position: small ? [0, 0.8, 11] : [0, 0.7, 9.5], fov: 34 }}
            eventSource={source as unknown as React.MutableRefObject<HTMLElement>}
            eventPrefix="client"
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            aria-label="Model 3D sensor ultrasonik di atas servo"
          >
            <ambientLight intensity={0.55} />
            <hemisphereLight args={['#fff4e8', '#1b1a18', 0.7]} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} />
            <pointLight position={[-3.5, 1, 3]} intensity={18} distance={12} color={ORANGE} />
            <Rig readout={readout} reduce={reduce} />
          </Canvas>
        </Boundary>
      ) : (
        <Fallback />
      )}
    </div>
  );
}
