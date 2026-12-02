import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * "Knowledge network" — a slowly turning constellation of skill nodes.
 * Bright pulses travel along the edges: learning moving through a connected curriculum.
 * Pointer position tilts the network for subtle spatial depth.
 */

const NODE_COUNT = 170
const RADIUS = 2.35
const PULSES = 18

function fibonacciSphere(n: number, r: number) {
  const pts: THREE.Vector3[] = []
  const phi = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const theta = phi * i
    // slight organic jitter so it doesn't look like a perfect lattice
    const j = 1 + Math.sin(i * 12.9898) * 0.06
    pts.push(new THREE.Vector3(Math.cos(theta) * rad * r * j, y * r * j, Math.sin(theta) * rad * r * j))
  }
  return pts
}

function makeDotTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.35, 'rgba(255,255,255,0.85)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function Network({ pointer, reduced }: { pointer: React.MutableRefObject<{ x: number; y: number }>; reduced: boolean }) {
  const group = useRef<THREE.Group>(null)
  const pulseGeo = useRef<THREE.BufferGeometry>(null)
  const hubs = useRef<THREE.Group>(null)
  const dot = useMemo(makeDotTexture, [])

  const { nodes, edges, adjacency, lineGeo, pointGeo, hubIdx } = useMemo(() => {
    const nodes = fibonacciSphere(NODE_COUNT, RADIUS)
    const edges: [number, number][] = []
    const adjacency: number[][] = nodes.map(() => [])
    const seen = new Set<string>()
    nodes.forEach((p, i) => {
      const nearest = nodes
        .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3)
      nearest.forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`
        if (seen.has(key)) return
        seen.add(key)
        edges.push([i, j])
        adjacency[i].push(j)
        adjacency[j].push(i)
      })
    })
    const linePos = new Float32Array(edges.length * 6)
    edges.forEach(([a, b], k) => {
      linePos.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], k * 6)
    })
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3))

    const pPos = new Float32Array(nodes.length * 3)
    const pCol = new Float32Array(nodes.length * 3)
    const base = new THREE.Color('#9FB2FF')
    const mint = new THREE.Color('#2EE6A6')
    nodes.forEach((n, i) => {
      pPos.set([n.x, n.y, n.z], i * 3)
      const c = i % 23 === 0 ? mint : base
      pCol.set([c.r, c.g, c.b], i * 3)
    })
    const pointGeo = new THREE.BufferGeometry()
    pointGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
    pointGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
    const hubIdx = [7, 31, 58, 84, 109, 133, 151]
    return { nodes, edges, adjacency, lineGeo, pointGeo, hubIdx }
  }, [])

  // Pulse state: each pulse travels from node `from` to node `to`.
  const pulses = useMemo(
    () =>
      Array.from({ length: PULSES }).map((_, i) => {
        const [from, to] = edges[(i * 37) % edges.length]
        return { from, to, t: (i * 0.17) % 1, speed: 0.35 + ((i * 7) % 5) * 0.08 }
      }),
    [edges],
  )
  const pulsePositions = useMemo(() => new Float32Array(PULSES * 3), [])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return
    const dt = Math.min(delta, 0.05)
    if (!reduced) g.rotation.y += dt * 0.08
    const tx = pointer.current.y * 0.25
    const tz = -pointer.current.x * 0.12
    g.rotation.x += (tx - g.rotation.x) * 0.04
    g.rotation.z += (tz - g.rotation.z) * 0.04

    // pulses
    pulses.forEach((p, i) => {
      if (!reduced) p.t += dt * p.speed
      if (p.t >= 1) {
        p.t = 0
        p.from = p.to
        const next = adjacency[p.from]
        p.to = next[Math.floor(Math.random() * next.length)]
      }
      const a = nodes[p.from]
      const b = nodes[p.to]
      pulsePositions[i * 3] = a.x + (b.x - a.x) * p.t
      pulsePositions[i * 3 + 1] = a.y + (b.y - a.y) * p.t
      pulsePositions[i * 3 + 2] = a.z + (b.z - a.z) * p.t
    })
    if (pulseGeo.current) {
      const attr = pulseGeo.current.getAttribute('position') as THREE.BufferAttribute
      attr.needsUpdate = true
    }

    // hub breathing
    if (hubs.current && !reduced) {
      const t = state.clock.elapsedTime
      hubs.current.children.forEach((c, i) => {
        const s = 0.42 + Math.sin(t * 1.6 + i * 1.3) * 0.06
        c.scale.setScalar(s)
      })
    }
  })

  const hubColors = ['#5B7CFF', '#2EE6A6', '#9A82FF', '#5B7CFF', '#2EE6A6', '#9A82FF', '#5B7CFF']

  return (
    <group ref={group}>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#7890FF" transparent opacity={0.3} />
      </lineSegments>
      <points geometry={pointGeo}>
        <pointsMaterial size={0.095} map={dot} vertexColors transparent depthWrite={false} sizeAttenuation />
      </points>
      <points>
        <bufferGeometry ref={pulseGeo}>
          <bufferAttribute attach="attributes-position" args={[pulsePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.14} map={dot} color="#CFFFF0" transparent depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
      </points>
      <group ref={hubs}>
        {hubIdx.map((idx, i) => (
          <sprite key={idx} position={nodes[idx]} scale={0.42}>
            <spriteMaterial map={dot} color={hubColors[i]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        ))}
      </group>
      <OrbitRing radius={3.15} tilt={[1.2, 0.2, 0.3]} speed={0.18} reduced={reduced} color="#7C5CFF" />
      <OrbitRing radius={3.55} tilt={[1.45, -0.5, -0.2]} speed={-0.12} reduced={reduced} color="#2F5BFF" />
    </group>
  )
}

function OrbitRing({ radius, tilt, speed, reduced, color }: { radius: number; tilt: [number, number, number]; speed: number; reduced: boolean; color: string }) {
  const sat = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => {
    const pts = Array.from({ length: 129 }).map((_, i) => {
      const a = (i / 128) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0)
    })
    return new THREE.BufferGeometry().setFromPoints(pts)
  }, [radius])
  useFrame((s) => {
    if (!sat.current) return
    const a = (reduced ? 0.6 : s.clock.elapsedTime * speed) + radius
    sat.current.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0)
  })
  return (
    <group rotation={tilt}>
      <lineLoop geometry={geo}>
        <lineBasicMaterial color={color} transparent opacity={0.28} />
      </lineLoop>
      <mesh ref={sat}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color="#EEF1FA" />
      </mesh>
    </group>
  )
}

function FogSetup() {
  const { scene } = useThree()
  useEffect(() => {
    scene.fog = new THREE.Fog('#070A16', 5.2, 10.5)
  }, [scene])
  return null
}

export default function HeroScene({ pointer }: { pointer: React.MutableRefObject<{ x: number; y: number }> }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Pause rendering when the hero scrolls out of view.
  useEffect(() => {
    if (!wrap.current) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.01 })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.4], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <FogSetup />
        <Network pointer={pointer} reduced={reduced} />
      </Canvas>
    </div>
  )
}
