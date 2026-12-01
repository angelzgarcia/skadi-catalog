import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function dotTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.45, 'rgba(255,255,255,.85)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Snow({ count = 1400, color = '#9aa3ad' }) {
  const ref = useRef()
  const { positions, speeds, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const phases = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10
      speeds[i] = 0.25 + Math.random() * 0.6
      phases[i] = Math.random() * Math.PI * 2
    }
    return { positions, speeds, phases }
  }, [count])
  const map = useMemo(dotTexture, [])

  useFrame((state, dt) => {
    const arr = ref.current.geometry.attributes.position.array
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const k = i * 3
      arr[k + 1] -= speeds[i] * dt
      arr[k] += Math.sin(t * 0.6 + phases[i]) * 0.004 + 0.002
      if (arr[k + 1] < -7) {
        arr[k + 1] = 7
        arr[k] = (Math.random() - 0.5) * 22
      }
      if (arr[k] > 11) arr[k] = -11
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={map} color={color} size={0.085} sizeAttenuation transparent depthWrite={false} opacity={0.9} />
    </points>
  )
}

function Crystal({ position = [0, 0, 0], scale = 1 }) {
  const group = useRef()
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1.5, 0), [])
  const inner = useMemo(() => new THREE.OctahedronGeometry(0.85, 0), [])
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo])

  useFrame((state, dt) => {
    const g = group.current
    const { x, y } = state.pointer
    g.rotation.y += dt * 0.18
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, y * 0.35, 0.04)
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -x * 0.25, 0.04)
    g.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8) * 0.12
    g.children[2].rotation.y -= dt * 0.5
  })

  return (
    <group ref={group} position={position} scale={scale}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#eef2f6" roughness={0.18} metalness={0.05} clearcoat={1} clearcoatRoughness={0.15} flatShading transparent opacity={0.82} />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#0a0a0a" transparent opacity={0.35} />
      </lineSegments>
      <mesh geometry={inner}>
        <meshStandardMaterial color="#0a0a0a" roughness={0.4} metalness={0.6} flatShading />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.25, 0.008, 8, 128]} />
        <meshBasicMaterial color="#0a0a0a" transparent opacity={0.25} />
      </mesh>
    </group>
  )
}

export default function WinterScene({ compact = false }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      frameloop={reduced ? 'demand' : 'always'}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} />
      <directionalLight position={[-6, -2, -3]} intensity={0.6} color="#b8c7d6" />
      <Snow count={compact ? 700 : 1400} />
      <Crystal position={compact ? [1.35, 2.35, -1] : [2.9, 0, 0]} scale={compact ? 0.5 : 1.15} />
    </Canvas>
  )
}
