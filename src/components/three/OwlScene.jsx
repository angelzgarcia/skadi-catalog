import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/* ──────────────────────────────────────────────────────────────
   Búho nival (snowy owl) procedural.
   - Cabeza y ojos siguen al cursor (con pupilas que se dilatan)
   - Parpadeo aleatorio, inclinación curiosa, respiración, mechones
   - Se duerme si no mueves el cursor; despierta al moverlo
   - Scroll: despliega alas, aletea cada vez más rápido y despega
   - Clic: "ulula" (sacude plumas, alas y cabeza)
   ────────────────────────────────────────────────────────────── */

const C = {
  white: '#f6f4ef',
  face: '#ffffff',
  cream: '#ece7dc',
  speck: '#2a2a2c',
  beak: '#3b3633',
  iris: '#f4b400',
  pupil: '#0b0b0c',
  branch: '#2d2621',
  claw: '#3e3732',
  scarf: '#b42318',
  scarfDark: '#8f1b12',
  hat: '#1f1f22',
  hatStripe: '#3a3a3f',
}

const { damp, clamp, smoothstep, lerp } = THREE.MathUtils
const UP = new THREE.Vector3(0, 0, 1)

// Punto y normal sobre un elipsoide (θ = 0 apunta a +z, hacia la cámara)
function ellipsoidPoint(a, b, c, theta, phi) {
  const p = new THREE.Vector3(a * Math.sin(phi) * Math.sin(theta), b * Math.cos(phi), c * Math.sin(phi) * Math.cos(theta))
  const n = new THREE.Vector3(p.x / (a * a), p.y / (b * b), p.z / (c * c)).normalize()
  return { p, n }
}

// Rellena un InstancedMesh con transformaciones orientadas a la normal
function useInstances(ref, items) {
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const tilt = new THREE.Quaternion()
    items.forEach((it, i) => {
      q.setFromUnitVectors(UP, it.n)
      if (it.tilt) q.multiply(tilt.setFromAxisAngle(new THREE.Vector3(1, 0, 0), it.tilt))
      if (it.roll) q.multiply(tilt.setFromAxisAngle(UP, it.roll))
      m.compose(it.p, q, it.s)
      ref.current.setMatrixAt(i, m)
      if (it.color) ref.current.setColorAt(i, new THREE.Color(it.color))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [ref, items])
}

function Instanced({ items, color, roughness = 0.9, geometry }) {
  const ref = useRef()
  useInstances(ref, items)
  return (
    <instancedMesh ref={ref} args={[geometry, undefined, items.length]}>
      <meshStandardMaterial color={color} roughness={roughness} />
    </instancedMesh>
  )
}

const BODY = [1, 1.25, 0.95]
const sphereGeo = new THREE.SphereGeometry(1, 14, 10)

/* ── Plumaje del cuerpo: escamas del pecho y moteado ── */
function Plumage() {
  const { scales, specks } = useMemo(() => {
    const [a, b, c] = BODY
    const scales = []
    const specks = []
    const rows = 13
    for (let r = 0; r < rows; r++) {
      const phi = lerp(0.62, 2.45, r / (rows - 1))
      const n = 10
      for (let j = 0; j < n; j++) {
        const theta = lerp(-1.0, 1.0, (j + (r % 2) * 0.5) / n)
        const { p, n: nn } = ellipsoidPoint(a, b, c, theta, phi)
        scales.push({ p: p.clone().multiplyScalar(0.992), n: nn, s: new THREE.Vector3(0.11, 0.07, 0.016), tilt: 0.5, color: r % 3 === 0 ? C.cream : C.white })
        if ((r + j) % 4 === 0 && r > 1) {
          const { p: sp, n: sn } = ellipsoidPoint(a, b, c, theta + 0.02, phi + 0.05)
          specks.push({ p: sp.multiplyScalar(1.004), n: sn, s: new THREE.Vector3(0.045, 0.018, 0.008), tilt: 0.2 })
        }
      }
    }
    // Moteado en costados y espalda
    const N = 220
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const rad = Math.sqrt(1 - y * y)
      const th = i * 2.399963
      const dir = new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad)
      if (dir.z > 0.25 || y > 0.75 || y < -0.85) continue
      const p = new THREE.Vector3(dir.x * a, dir.y * b, dir.z * c)
      const n = new THREE.Vector3(p.x / (a * a), p.y / (b * b), p.z / (c * c)).normalize()
      specks.push({ p: p.multiplyScalar(1.01), n, s: new THREE.Vector3(0.06, 0.03, 0.012), roll: (i % 5) * 0.3 })
    }
    return { scales, specks }
  }, [])

  return (
    <>
      <Instanced items={scales} color="#ffffff" geometry={sphereGeo} />
      <Instanced items={specks} color={C.speck} geometry={sphereGeo} roughness={0.7} />
    </>
  )
}

/* ── Un ojo: iris, pupila, brillo y párpado ── */
function Eye({ side, eyeRef, lidRef, pupilRef }) {
  return (
    <group position={[side * 0.29, 0.06, 0.66]}>
      {/* disco facial alrededor del ojo */}
      <mesh position={[0, 0, -0.06]} scale={[0.36, 0.34, 0.14]} geometry={sphereGeo}>
        <meshStandardMaterial color={C.face} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0, 0.02]} scale={[0.25, 0.25, 0.08]} geometry={sphereGeo}>
        <meshStandardMaterial color={C.speck} roughness={0.6} />
      </mesh>
      <group ref={eyeRef} position={[0, 0, 0.04]}>
        <mesh scale={0.2} geometry={sphereGeo}>
          <meshStandardMaterial color={C.iris} emissive="#6b4700" emissiveIntensity={0.35} roughness={0.25} />
        </mesh>
        <mesh ref={pupilRef} position={[0, 0, 0.13]} scale={[0.1, 0.1, 0.08]} geometry={sphereGeo}>
          <meshStandardMaterial color={C.pupil} roughness={0.15} metalness={0.2} />
        </mesh>
        <mesh position={[0.06 * side, 0.07, 0.19]} scale={0.03} geometry={sphereGeo}>
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* párpado: domo que gira para cubrir el ojo */}
      <mesh ref={lidRef} position={[0, 0, 0.04]}>
        <sphereGeometry args={[0.215, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={C.white} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/* ── Cabeza ── */
function Head({ refs, st }) {
  const headSpecks = useMemo(() => {
    const out = []
    for (let i = 0; i < 46; i++) {
      const theta = (i * 2.399963) % (Math.PI * 2)
      const phi = 0.25 + ((i * 0.618) % 1) * 1.15
      const { p, n } = ellipsoidPoint(0.86, 0.76, 0.82, theta, phi)
      if (p.z > 0.45 && p.y < 0.45) continue
      out.push({ p: p.multiplyScalar(1.01), n, s: new THREE.Vector3(0.045, 0.022, 0.01), roll: i * 0.4 })
    }
    return out
  }, [])

  return (
    <group ref={refs.head} position={[0, 0.98, 0.02]}>
      <group position={[0, 0.42, 0]}>
        <mesh scale={[0.86, 0.76, 0.82]} geometry={sphereGeo}>
          <meshStandardMaterial color={C.white} roughness={0.92} />
        </mesh>
        <Instanced items={headSpecks} color={C.speck} geometry={sphereGeo} roughness={0.7} />
        <Eye side={-1} eyeRef={refs.eyeL} lidRef={refs.lidL} pupilRef={refs.pupilL} />
        <Eye side={1} eyeRef={refs.eyeR} lidRef={refs.lidR} pupilRef={refs.pupilR} />
        {/* cejas */}
        {[-1, 1].map((s) => (
          <mesh key={s} ref={s < 0 ? refs.browL : refs.browR} position={[s * 0.3, 0.33, 0.68]} rotation={[0, 0, s * 0.22]}>
            <capsuleGeometry args={[0.022, 0.26, 4, 8]} />
            <meshStandardMaterial color={C.speck} roughness={0.7} />
          </mesh>
        ))}
        {/* pico */}
        <group position={[0, -0.13, 0.76]} rotation={[1.95, 0, 0]}>
          <mesh>
            <coneGeometry args={[0.085, 0.26, 16]} />
            <meshStandardMaterial color={C.beak} roughness={0.35} />
          </mesh>
        </group>
        {/* mechones (orejas) */}
        {[-1, 1].map((s) => (
          <mesh key={s} ref={s < 0 ? refs.tuftL : refs.tuftR} position={[s * 0.48, 0.6, 0.08]} rotation={[-0.15, 0, s * -0.55]}>
            <coneGeometry args={[0.12, 0.34, 10]} />
            <meshStandardMaterial color={C.cream} roughness={0.9} />
          </mesh>
        ))}
        <Beanie st={st} />
      </group>
    </group>
  )
}

/* ── Ala con plumas primarias que se abren en abanico ── */
function Wing({ side, wingRef, featherRefs }) {
  const N = 8
  const bars = useMemo(() => Array.from({ length: N }, (_, i) => i), [])
  return (
    <group position={[side * 0.86, 0.38, -0.08]} scale={[side, 1, 1]}>
      <group ref={wingRef}>
        {/* coberteras */}
        <mesh position={[0.08, -0.5, 0]} scale={[0.34, 0.72, 0.17]} geometry={sphereGeo}>
          <meshStandardMaterial color={C.white} roughness={0.9} />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} position={[0.12 + (k % 2) * 0.1, -0.25 - k * 0.2, 0.15]} scale={[0.06, 0.03, 0.012]} rotation={[0, 0, 0.4]} geometry={sphereGeo}>
            <meshStandardMaterial color={C.speck} roughness={0.7} />
          </mesh>
        ))}
        {/* primarias */}
        {bars.map((i) => {
          const L = 1.05 - i * 0.055
          return (
            <group key={i} ref={(el) => (featherRefs.current[i] = el)} position={[0.05 + i * 0.025, -0.22, -0.02 - i * 0.012]}>
              <mesh position={[0, -L / 2, 0]} scale={[0.1, L / 2, 0.028]} geometry={sphereGeo}>
                <meshStandardMaterial color={i % 2 ? C.white : C.cream} roughness={0.9} />
              </mesh>
              {[0.35, 0.62, 0.85].map((t) => (
                <mesh key={t} position={[0, -L * t, 0.022]} scale={[0.085, 0.022, 0.01]} geometry={sphereGeo}>
                  <meshStandardMaterial color={C.speck} roughness={0.7} />
                </mesh>
              ))}
            </group>
          )
        })}
      </group>
    </group>
  )
}

/* ── Gorro tejido con pompón que rebota (resorte) ── */
function Beanie({ st }) {
  const pom = useRef()
  const spring = useRef({ x: 0, z: 0, vx: 0, vz: 0, lastYaw: 0 })
  const ribs = useMemo(() => Array.from({ length: 30 }, (_, i) => (i / 30) * Math.PI * 2), [])
  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = st.current
    const sp = spring.current
    // fuerza: aleteo, ulular y giro de cabeza
    const yaw = s.headYaw || 0
    const yawVel = (yaw - sp.lastYaw) / Math.max(dt, 1e-3)
    sp.lastYaw = yaw
    const fx = -yawVel * 0.6 + Math.sin(s.flapPhase || 0) * 0.5 * (s.spread || 0)
    const fz = (s.hootK || 0) * 4 + Math.cos(s.flapPhase || 0) * 0.4 * (s.spread || 0)
    sp.vx += (-38 * sp.x - 4.5 * sp.vx + fx * 12) * dt
    sp.vz += (-38 * sp.z - 4.5 * sp.vz + fz * 12) * dt
    sp.x += sp.vx * dt
    sp.z += sp.vz * dt
    pom.current.rotation.z = clamp(sp.x, -0.9, 0.9)
    pom.current.rotation.x = clamp(sp.z, -0.9, 0.9)
  })
  return (
    <group position={[0, 0.4, -0.02]}>
      <mesh scale={[0.78, 0.5, 0.75]}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={C.hat} roughness={0.95} />
      </mesh>
      {/* franjas tejidas */}
      {[0.16, 0.3].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.96, 1]}>
          <torusGeometry args={[0.78 * Math.sqrt(1 - (y / 0.5) ** 2) * 0.99, 0.018, 6, 48]} />
          <meshStandardMaterial color={C.hatStripe} roughness={0.9} />
        </mesh>
      ))}
      {/* doblez acanalado */}
      <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.96, 1]}>
        <torusGeometry args={[0.77, 0.085, 10, 48]} />
        <meshStandardMaterial color={C.hat} roughness={1} />
      </mesh>
      {ribs.map((a) => (
        <mesh key={a} position={[Math.sin(a) * 0.835, 0.02, Math.cos(a) * 0.8]} rotation={[0, a, 0]}>
          <capsuleGeometry args={[0.022, 0.1, 3, 6]} />
          <meshStandardMaterial color={C.hatStripe} roughness={1} />
        </mesh>
      ))}
      <group ref={pom} position={[0, 0.48, 0]}>
        <mesh position={[0, 0.12, 0]} scale={0.17} geometry={sphereGeo}>
          <meshStandardMaterial color={C.cream} roughness={1} />
        </mesh>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[Math.cos(i * 2.4) * 0.12, 0.12 + Math.sin(i * 1.7) * 0.11, Math.sin(i * 2.4) * 0.12]} scale={0.07} geometry={sphereGeo}>
            <meshStandardMaterial color={C.white} roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/* ── Bufanda: anillo al cuello + dos puntas con física de resorte ── */
function ScarfTail({ st, side, len }) {
  const seg1 = useRef()
  const seg2 = useRef()
  const sp = useRef({ a: 0, va: 0, b: 0, vb: 0, t: 0, vt: 0 })
  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = st.current
    const t = state.clock.elapsedTime
    const p = sp.current
    const wind = Math.sin(t * 1.3 + side) * 0.08 + Math.sin(t * 3.1 + side * 2) * 0.03 + (s.windX || 0) * 0.25
    const lift = (s.lift || 0)
    const flapF = Math.sin((s.flapPhase || 0) + side) * 0.35 * (s.spread || 0)
    const targetA = -0.38 + wind + flapF - lift * 0.9 + (s.hootK || 0) * 0.3
    const targetT = wind * 1.5 + (s.bodyYawVel || 0) * -0.3
    p.va += (-30 * (p.a - targetA) - 5 * p.va) * dt
    p.a += p.va * dt
    p.vt += (-25 * (p.t - targetT) - 4 * p.vt) * dt
    p.t += p.vt * dt
    p.vb += (-40 * (p.b - (p.a - targetA) * -0.8 - flapF * 0.6) - 5 * p.vb) * dt
    p.b += p.vb * dt
    seg1.current.rotation.x = p.a
    seg1.current.rotation.z = p.t
    seg2.current.rotation.x = p.b
  })
  return (
    <group position={[side * 0.24, 0.9, 0.78]} rotation={[0, side * 0.2, 0]}>
    <group ref={seg1}>
      <mesh position={[0, -len / 2, 0.02]} scale={[0.15, len / 2, 0.035]} geometry={sphereGeo}>
        <meshStandardMaterial color={C.scarf} roughness={0.95} />
      </mesh>
      <mesh position={[0, -len * 0.5, 0.055]} scale={[0.15, 0.03, 0.01]} geometry={sphereGeo}>
        <meshStandardMaterial color={C.white} roughness={1} />
      </mesh>
      <group ref={seg2} position={[0, -len * 0.92, 0.02]}>
        <mesh position={[0, -len * 0.42, 0]} scale={[0.15, len * 0.45, 0.035]} geometry={sphereGeo}>
          <meshStandardMaterial color={C.scarf} roughness={0.95} />
        </mesh>
        <mesh position={[0, -len * 0.45, 0.034]} scale={[0.15, 0.03, 0.01]} geometry={sphereGeo}>
          <meshStandardMaterial color={C.white} roughness={1} />
        </mesh>
        {/* flecos */}
        {[-0.1, -0.05, 0, 0.05, 0.1].map((x) => (
          <mesh key={x} position={[x, -len * 0.9 - 0.06, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.14, 5]} />
            <meshStandardMaterial color={C.scarf} roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
    </group>
  )
}

function Scarf({ st }) {
  const knots = useMemo(() => Array.from({ length: 26 }, (_, i) => (i / 26) * Math.PI * 2), [])
  return (
    <group>
      <mesh position={[0, 0.98, 0.03]} rotation={[Math.PI / 2 - 0.08, 0, 0]} scale={[1, 0.96, 1]}>
        <torusGeometry args={[0.66, 0.15, 14, 48]} />
        <meshStandardMaterial color={C.scarf} roughness={0.95} />
      </mesh>
      {/* textura de punto */}
      {knots.map((a) => (
        <mesh key={a} position={[Math.sin(a) * 0.8, 0.98 + Math.cos(a) * 0.05, Math.cos(a) * 0.78 + 0.03]} rotation={[0, a, 0]} scale={[0.05, 0.11, 0.03]} geometry={sphereGeo}>
          <meshStandardMaterial color={C.scarfDark} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0.05, 0.92, 0.8]} scale={[0.2, 0.14, 0.11]} geometry={sphereGeo}>
        <meshStandardMaterial color={C.scarf} roughness={0.95} />
      </mesh>
      <ScarfTail st={st} side={1} len={0.62} />
      <ScarfTail st={st} side={-1} len={0.5} />
    </group>
  )
}

function Feet() {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.32, -1.13, 0.38]}>
          <mesh scale={[0.2, 0.16, 0.2]} geometry={sphereGeo}>
            <meshStandardMaterial color={C.white} roughness={0.95} />
          </mesh>
          {[-0.35, 0, 0.35].map((r) => (
            <group key={r} rotation={[0, r, 0]}>
              <mesh position={[0, -0.12, 0.13]} rotation={[1.2, 0, 0]}>
                <capsuleGeometry args={[0.045, 0.16, 4, 8]} />
                <meshStandardMaterial color={C.white} roughness={0.95} />
              </mesh>
              <mesh position={[0, -0.22, 0.24]} rotation={[2.3, 0, 0]}>
                <coneGeometry args={[0.028, 0.12, 8]} />
                <meshStandardMaterial color={C.claw} roughness={0.4} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  )
}

function Branch() {
  return (
    <group position={[0, -1.38, 0.32]} rotation={[0, 0.18, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2 + 0.04]}>
        <cylinderGeometry args={[0.1, 0.16, 6.5, 14]} />
        <meshStandardMaterial color={C.branch} roughness={0.95} />
      </mesh>
      {/* nieve sobre la rama */}
      {[-2.4, -1.6, -0.9, 0.9, 1.7, 2.5].map((x, i) => (
        <mesh key={x} position={[x, 0.12, 0]} scale={[0.34 + (i % 3) * 0.08, 0.07, 0.15]} geometry={sphereGeo}>
          <meshStandardMaterial color="#ffffff" roughness={1} />
        </mesh>
      ))}
      <mesh position={[2.1, 0.32, -0.05]} rotation={[0, 0, -0.9]}>
        <cylinderGeometry args={[0.025, 0.05, 0.7, 8]} />
        <meshStandardMaterial color={C.branch} roughness={0.95} />
      </mesh>
      <mesh position={[-1.9, -0.22, 0.05]} rotation={[0, 0, 0.8]}>
        <cylinderGeometry args={[0.02, 0.045, 0.55, 8]} />
        <meshStandardMaterial color={C.branch} roughness={0.95} />
      </mesh>
    </group>
  )
}

/* ── Búho completo + animación ── */
function Owl({ input, compact }) {
  const root = useRef()
  const flyer = useRef()
  const body = useRef()
  const tail = useRef()
  const wingL = useRef()
  const wingR = useRef()
  const feathersL = useRef([])
  const feathersR = useRef([])
  const refs = {
    head: useRef(), eyeL: useRef(), eyeR: useRef(), lidL: useRef(), lidR: useRef(), pupilL: useRef(), pupilR: useRef(),
    browL: useRef(), browR: useRef(), tuftL: useRef(), tuftR: useRef(),
  }
  const st = useRef({ blinkAt: 2, blink: 0, tiltAt: 4, tilt: 0, sleep: 0, spread: 0, flapPhase: 0, puff: 0, prevScroll: 0, hoot: -10 })

  const base = compact ? { x: 0, y: 1.7, s: 0.6 } : { x: 2.75, y: -0.15, s: 1.05 }

  useFrame((state, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const t = state.clock.elapsedTime
    const s = st.current
    s.now = t
    let { px, py } = input.current
    const { scroll, lastMove, touch } = input.current
    // En pantallas táctiles no hay cursor: el búho mira a su alrededor solo
    if (touch && t - lastMove > 2.5) {
      if (!s.gazeAt || t > s.gazeAt) {
        s.gaze = [(Math.random() - 0.5) * 1.6 + 0.45, (Math.random() - 0.5) * 1.2]
        s.gazeAt = t + 1.5 + Math.random() * 2.5
      }
      px = s.gaze[0]
      py = s.gaze[1]
    }

    // Velocidad de scroll → plumas esponjadas
    const v = Math.abs(scroll - s.prevScroll) / Math.max(dt, 1e-3)
    s.prevScroll = scroll
    s.puff = damp(s.puff, clamp(v * 0.6, 0, 1), 4, dt)

    // Sueño cuando el cursor está quieto
    const idle = !touch && t - lastMove > 6
    s.sleep = damp(s.sleep, idle ? 1 : 0, idle ? 0.6 : 6, dt)

    // Ulular (clic)
    const hk = clamp(1 - (t - s.hoot) / 0.9, 0, 1)
    const hoot = Math.sin(hk * Math.PI) * hk

    // Parpadeo aleatorio (a veces doble)
    if (t > s.blinkAt) {
      s.blink = 1
      s.blinkAt = t + 1.8 + Math.random() * 3.5
      if (Math.random() < 0.25) s.double = t + 0.28
    }
    if (s.double && t > s.double) {
      s.blink = 1
      s.double = 0
    }
    s.blink = Math.max(0, s.blink - dt * 7)

    // Inclinación curiosa de cabeza
    if (t > s.tiltAt) {
      s.tiltTarget = Math.random() < 0.55 ? (Math.random() - 0.5) * 0.7 : 0
      s.tiltAt = t + 2.5 + Math.random() * 4
    }

    // Scroll: alas → aleteo → despegue
    const spreadT = smoothstep(scroll, 0.04, 0.38)
    const lift = smoothstep(scroll, 0.42, 1)
    s.spread = damp(s.spread, Math.max(spreadT, hoot * 0.5), 5, dt)
    const flapSpeed = 5 + lift * 9 + spreadT * 3
    s.flapPhase += dt * flapSpeed
    const flap = Math.sin(s.flapPhase) * (0.15 + 0.55 * s.spread) * s.spread

    // Posición del grupo (despega hacia arriba y hacia la cámara)
    const fly = flyer.current
    fly.position.y = damp(fly.position.y, lift * 3.2 + Math.sin(s.flapPhase) * 0.12 * lift, 6, dt)
    fly.position.z = damp(fly.position.z, lift * 1.6, 6, dt)
    fly.position.x = damp(fly.position.x, -lift * 0.8, 6, dt)
    fly.rotation.x = damp(fly.rotation.x, -lift * 0.35, 6, dt)

    // Cuerpo: respiración, inclinación hacia el cursor, plumas esponjadas
    const breathe = 1 + Math.sin(t * 2.1) * 0.016 * (1 + s.sleep)
    const puff = 1 + s.puff * 0.06 + hoot * 0.08
    body.current.scale.set(puff, breathe * puff, puff)
    root.current.rotation.y = damp(root.current.rotation.y, (px - 0.45) * 0.28, 3, dt)
    root.current.rotation.z = damp(root.current.rotation.z, -flap * 0.05, 6, dt)

    // Cabeza: sigue al cursor (los búhos giran mucho la cabeza)
    const yaw = clamp((px - 0.45) * 0.8, -0.95, 0.75) * (1 - s.sleep * 0.7)
    const pitch = clamp(-py * 0.45, -0.45, 0.4) + s.sleep * 0.3 + hoot * 0.35
    const head = refs.head.current
    head.rotation.y = damp(head.rotation.y, yaw, 5, dt)
    head.rotation.x = damp(head.rotation.x, pitch, 5, dt)
    s.tilt = damp(s.tilt, (s.tiltTarget || 0) * (1 - s.sleep) + s.sleep * 0.25, 3, dt)
    head.rotation.z = s.tilt
    head.position.y = 0.98 + Math.sin(t * 2.1 + 0.6) * 0.012 - hoot * 0.08

    // Ojos: rastreo fino, pupilas que se dilatan con sorpresa y en penumbra
    const ex = clamp(-py * 0.35, -0.35, 0.35)
    const ey = clamp((px - 0.45) * 0.6 - head.rotation.y * 0.4, -0.5, 0.5)
    ;[refs.eyeL, refs.eyeR].forEach((r) => {
      r.current.rotation.x = damp(r.current.rotation.x, ex, 10, dt)
      r.current.rotation.y = damp(r.current.rotation.y, ey, 10, dt)
    })
    const dil = 1 + s.puff * 0.35 + hoot * 0.4 + s.sleep * 0.15
    ;[refs.pupilL, refs.pupilR].forEach((r) => r.current.scale.set(0.1 * dil, 0.1 * dil, 0.08))

    // Párpados: abierto ≈ -0.25, cerrado ≈ π/2
    const blinkK = Math.sin(Math.min(s.blink, 1) * Math.PI)
    const closed = Math.max(blinkK, s.sleep * 0.82) * (1 - hoot)
    const lidRot = lerp(-0.3, Math.PI / 2, closed)
    refs.lidL.current.rotation.x = lidRot
    refs.lidR.current.rotation.x = lidRot

    // Cejas y mechones: expresión
    const surprise = Math.max(s.puff, hoot)
    refs.browL.current.position.y = 0.33 + surprise * 0.06 - s.sleep * 0.03
    refs.browR.current.position.y = refs.browL.current.position.y
    refs.browL.current.rotation.z = -0.22 - surprise * 0.15 + s.sleep * 0.12
    refs.browR.current.rotation.z = -refs.browL.current.rotation.z
    const twitch = Math.sin(t * 9) * 0.04 * (Math.sin(t * 0.7) > 0.85 ? 1 : 0)
    refs.tuftL.current.rotation.z = 0.55 + twitch - surprise * 0.25 + s.sleep * 0.25
    refs.tuftR.current.rotation.z = -refs.tuftL.current.rotation.z

    // Alas: plegadas ↔ abiertas con aleteo; plumas en abanico
    const wingZ = lerp(0.1, 1.85, s.spread) + flap + hoot * 0.25 * Math.sin(t * 30)
    const wingX = lerp(0, -0.35, s.spread)
    ;[wingL, wingR].forEach((w) => {
      w.current.rotation.z = wingZ
      w.current.rotation.x = wingX
      w.current.rotation.y = lerp(0.15, -0.2, s.spread)
    })
    ;[feathersL, feathersR].forEach((fr) =>
      fr.current.forEach((f, i) => {
        if (!f) return
        const fan = lerp(-i * 0.035, -i * 0.21, s.spread) + Math.sin(s.flapPhase - i * 0.35) * 0.06 * s.spread
        f.rotation.z = fan
      }),
    )

    s.headYaw = head.rotation.y
    s.hootK = hoot
    s.lift = lift
    s.windX = px
    const ry = root.current.rotation.y
    s.bodyYawVel = (ry - (s.prevRy || 0)) / Math.max(dt, 1e-3)
    s.prevRy = ry

    // Cola
    tail.current.rotation.x = 0.55 + Math.sin(t * 1.3) * 0.03 + lift * 0.5
  })

  return (
    <group ref={root} position={[base.x, base.y, 0]} scale={base.s}>
      <group ref={flyer}>
        <group
          onPointerDown={(e) => {
            e.stopPropagation()
            st.current.hoot = st.current.now
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <group ref={body}>
            <mesh scale={BODY} geometry={sphereGeo}>
              <meshStandardMaterial color={C.white} roughness={0.92} />
            </mesh>
            <Plumage />
          </group>
          <Head refs={refs} st={st} />
          <Scarf st={st} />
          <Wing side={-1} wingRef={wingL} featherRefs={feathersL} />
          <Wing side={1} wingRef={wingR} featherRefs={feathersR} />
          <group ref={tail} position={[0, -0.82, -0.62]}>
            {[-2, -1, 0, 1, 2].map((k) => (
              <group key={k} rotation={[0, 0, k * 0.16]}>
                <mesh position={[0, -0.3, 0]} scale={[0.1, 0.34, 0.03]} geometry={sphereGeo}>
                  <meshStandardMaterial color={k % 2 ? C.cream : C.white} roughness={0.9} />
                </mesh>
                <mesh position={[0, -0.42, 0.025]} scale={[0.08, 0.02, 0.01]} geometry={sphereGeo}>
                  <meshStandardMaterial color={C.speck} />
                </mesh>
              </group>
            ))}
          </group>
          <Feet />
        </group>
      </group>
      <Branch />
    </group>
  )
}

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

function Snow({ count, input }) {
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
    const wind = (input.current.px || 0) * 0.01
    for (let i = 0; i < count; i++) {
      const k = i * 3
      arr[k + 1] -= speeds[i] * Math.min(dt, 0.05)
      arr[k] += Math.sin(t * 0.6 + phases[i]) * 0.004 + 0.002 + wind
      if (arr[k + 1] < -7) {
        arr[k + 1] = 7
        arr[k] = (Math.random() - 0.5) * 22
      }
      if (arr[k] > 11) arr[k] = -11
      if (arr[k] < -11) arr[k] = 11
    }
    ref.current.geometry.attributes.position.needsUpdate = true
    ref.current.position.y = input.current.scroll * 2
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={map} color="#9aa3ad" size={0.085} sizeAttenuation transparent depthWrite={false} opacity={0.9} />
    </points>
  )
}

function CameraRig({ input }) {
  useFrame((state, dt) => {
    const cam = state.camera
    cam.position.x = damp(cam.position.x, (input.current.px || 0) * 0.35, 2, dt)
    cam.position.y = damp(cam.position.y, (input.current.py || 0) * 0.2 + input.current.scroll * 0.6, 2, dt)
    cam.lookAt(0, input.current.scroll * 0.8, 0)
  })
  return null
}

export default function OwlScene({ compact = false, input }) {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 8.5], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={reduced ? 'demand' : 'always'}
      style={{ position: 'absolute', inset: 0 }}
    >
      <hemisphereLight args={['#ffffff', '#c9d3dc', 1.1]} />
      <directionalLight position={[4, 6, 6]} intensity={2.1} />
      <directionalLight position={[-6, 2, -4]} intensity={0.7} color="#b8c7d6" />
      <directionalLight position={[0, -3, 5]} intensity={0.35} />
      <Snow count={compact ? 600 : 1300} input={input} />
      <Owl input={input} compact={compact} />
      <CameraRig input={input} />
    </Canvas>
  )
}
