import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Environment, Lightformer } from '@react-three/drei'
import { simplex3 } from './shaders/noise'

export const PALETTE = {
  ink: '#0f1424',
  paper: '#f7f2e8',
  cobalt: '#1a56d6',
  floor: '#e8dfcc',
}

/**
 * Studio lighting shared by both scenes. Reflections come from local
 * Lightformers (no HDR download), so the scene stays self-contained.
 */
export function Studio({ shadows = false, shadowSize = 1024 }) {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[4, 8, 5]}
        intensity={1.6}
        castShadow={shadows}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-6, 2, -4]} intensity={0.6} color="#9db8ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, -6]} scale={[12, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={1.4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#f2f5ff" />
        <Lightformer form="ring" intensity={2.5} position={[5, 2, 3]} rotation-y={-Math.PI / 2} scale={2.5} color="#4d7fff" />
        <Lightformer form="rect" intensity={0.6} position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#f3ecdc" />
      </Environment>
    </>
  )
}

/**
 * The hero centerpiece material: a glossy physical material whose vertices
 * are displaced in the vertex shader by layered noise, a "magnetic" bulge
 * toward the pointer and a ripple sent out on click. Normals are rebuilt
 * from neighbouring displaced samples so lighting stays correct.
 */
export function useBlobMaterial() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector3(0, 0, 1) },
      uPull: { value: 0.3 },
      uPulse: { value: 0 },
      uPulseTime: { value: 10 },
    }),
    [],
  )

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: PALETTE.cobalt,
      roughness: 0.3,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
      sheen: 0.6,
      sheenColor: new THREE.Color('#a9c1ff'),
      sheenRoughness: 0.5,
    })
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          /* glsl */ `#include <common>
          uniform float uTime;
          uniform float uPull;
          uniform float uPulse;
          uniform float uPulseTime;
          uniform vec3 uPointer;
          ${simplex3}
          vec3 blobDisplace(vec3 p) {
            vec3 n = normalize(p);
            float base = length(p);
            float slow = snoise(n * 1.15 + vec3(0.0, uTime * 0.18, uTime * 0.11));
            float fine = snoise(n * 2.6 - vec3(uTime * 0.3)) * 0.14;
            float facing = dot(n, uPointer);
            float bulge = pow(max(facing, 0.0), 5.0) * uPull * 0.46;
            float ang = acos(clamp(facing, -1.0, 1.0));
            float ripple = sin(ang * 9.0 - uPulseTime * 11.0) * uPulse * 0.1 * smoothstep(3.2, 0.0, ang);
            return n * (base + (slow + fine) * 0.13 + bulge + ripple);
          }`,
        )
        .replace(
          '#include <beginnormal_vertex>',
          /* glsl */ `
          vec3 blobP0 = blobDisplace(position);
          vec3 blobT = normalize(cross(normal, abs(normal.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
          vec3 blobB = normalize(cross(normal, blobT));
          vec3 blobP1 = blobDisplace(position + blobT * 0.012);
          vec3 blobP2 = blobDisplace(position + blobB * 0.012);
          vec3 objectNormal = normalize(cross(blobP1 - blobP0, blobP2 - blobP0));`,
        )
        .replace('#include <begin_vertex>', 'vec3 transformed = blobP0;')
    }
    m.customProgramCacheKey = () => 'kinetic-blob'
    return m
  }, [uniforms])

  useEffect(() => () => material.dispose(), [material])
  return { material, uniforms }
}

/** Shared geometries for the small primitives in both scenes. */
export function usePrimitiveGeometries(detail = 1) {
  const geos = useMemo(() => {
    const seg = detail > 0.6 ? 1 : 0.6
    return {
      sphere: new THREE.SphereGeometry(0.5, Math.round(32 * seg), Math.round(24 * seg)),
      box: new THREE.BoxGeometry(0.8, 0.8, 0.8),
      cone: new THREE.ConeGeometry(0.5, 1, Math.round(32 * seg)),
      torus: new THREE.TorusGeometry(0.38, 0.16, Math.round(16 * seg), Math.round(40 * seg)),
      cylinder: new THREE.CylinderGeometry(0.48, 0.48, 0.42, Math.round(36 * seg)),
      ico: new THREE.IcosahedronGeometry(0.55, 0),
    }
  }, [detail])
  useEffect(() => () => Object.values(geos).forEach((g) => g.dispose()), [geos])
  return geos
}

/** Collision radius per primitive (approximated as spheres for the solver). */
export const COLLIDER = {
  sphere: 0.5,
  box: 0.56,
  cone: 0.52,
  torus: 0.52,
  cylinder: 0.5,
  ico: 0.52,
}

export function makeMaterial(tone) {
  const base = {
    ink: { color: PALETTE.ink, roughness: 0.45, metalness: 0.1 },
    paper: { color: '#c9bfac', roughness: 0.65, metalness: 0, envMapIntensity: 0.6 },
    cobalt: { color: PALETTE.cobalt, roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.2 },
  }[tone]
  return new THREE.MeshPhysicalMaterial({ ...base, emissive: new THREE.Color(PALETTE.cobalt), emissiveIntensity: 0 })
}
