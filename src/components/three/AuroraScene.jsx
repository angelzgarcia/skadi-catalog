import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/* Aurora boreal con shader: cortinas de luz animadas que se desplazan con el cursor,
   cielo estrellado y una silueta de montañas nevadas. */

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uRes;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;
    vec2 p = vec2(uv.x * aspect, uv.y);
    float t = uTime * 0.06;

    // cielo
    vec3 col = mix(vec3(0.015, 0.02, 0.05), vec3(0.03, 0.06, 0.12), uv.y);

    // estrellas con parpadeo
    vec2 sg = floor(p * 140.0);
    float st = hash(sg);
    float tw = 0.6 + 0.4 * sin(uTime * 2.0 + st * 40.0);
    vec2 sf = fract(p * 140.0) - 0.5;
    float dot_ = smoothstep(0.22, 0.0, length(sf));
    col += step(0.9965, st) * dot_ * tw * smoothstep(0.25, 0.9, uv.y) * 1.2;

    // cortinas de aurora (3 capas)
    vec2 m = (uMouse - 0.5) * 0.35;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float x = p.x * (1.1 + fk * 0.35) + m.x * (1.0 + fk) + t * (1.0 + fk * 0.4);
      float wave = fbm(vec2(x * 0.9, t * 2.0 + fk * 3.1)) * 0.55;
      float center = 0.52 + fk * 0.08 + wave * 0.6 + m.y * 0.4;
      float d = uv.y - center;
      float band = exp(-d * d * (40.0 - fk * 8.0));
      float rays = 0.55 + 0.45 * fbm(vec2(x * 7.0, uv.y * 1.5 - t * 6.0));
      float fade = smoothstep(-0.25, 0.05, d) * smoothstep(0.45, 0.0, d);
      vec3 c = mix(vec3(0.15, 1.0, 0.65), vec3(0.35, 0.55, 1.0), fk * 0.45 + uv.y * 0.3);
      c = mix(c, vec3(0.85, 0.35, 0.95), smoothstep(0.65, 0.95, uv.y) * 0.6);
      col += c * band * rays * fade * (0.85 - fk * 0.2);
    }

    // montañas nevadas
    float h1 = 0.2 + fbm(vec2(p.x * 1.6 + 3.0, 1.0)) * 0.22;
    float h2 = 0.12 + fbm(vec2(p.x * 2.6 + 9.0, 2.0)) * 0.16;
    float snow1 = smoothstep(h1 - 0.03, h1, uv.y);
    if (uv.y < h1) col = mix(vec3(0.05, 0.07, 0.11), vec3(0.75, 0.82, 0.9), smoothstep(h1 - 0.07, h1 - 0.005, uv.y) * 0.55);
    if (uv.y < h2) col = mix(vec3(0.02, 0.03, 0.05), vec3(0.6, 0.68, 0.78), smoothstep(h2 - 0.05, h2 - 0.004, uv.y) * 0.4);

    // viñeta
    vec2 q = uv - 0.5;
    col *= 1.0 - dot(q, q) * 0.9;
    gl_FragColor = vec4(col, 1.0);
  }
`

function Aurora({ mouse }) {
  const mat = useRef()
  const { size } = useThree()
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uRes: { value: new THREE.Vector2(1, 1) } }), [])
  useFrame((state, dt) => {
    const u = mat.current.uniforms
    u.uTime.value += Math.min(dt, 0.05)
    u.uMouse.value.lerp(new THREE.Vector2(mouse.current.x, mouse.current.y), 0.05)
    u.uRes.value.set(size.width, size.height)
  })
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} depthWrite={false} />
    </mesh>
  )
}

export default function AuroraScene({ mouse, active }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }} frameloop={active ? 'always' : 'never'} style={{ position: 'absolute', inset: 0 }}>
      <Aurora mouse={mouse} />
    </Canvas>
  )
}
