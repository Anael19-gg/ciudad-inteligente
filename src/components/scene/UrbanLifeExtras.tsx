import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const CAFE_CLUSTERS: { x: number; z: number; umbrella: string }[] = [
  // Central Plaza café terrace
  { x: -12, z: 57.5, umbrella: '#b85442' },
  { x: -7, z: 57.5, umbrella: '#2e5d7a' },
  { x: 7, z: 57.5, umbrella: '#c89b4b' },
  { x: 12, z: 57.5, umbrella: '#4b7a5e' },
  { x: -12, z: 68.5, umbrella: '#2e5d7a' },
  { x: 12, z: 68.5, umbrella: '#b85442' },
  // Main Avenue sidewalk outdoor cafés
  { x: -50, z: 11.4, umbrella: '#b85442' },
  { x: -46, z: 11.4, umbrella: '#d1b78a' },
  { x: 34, z: 11.4, umbrella: '#2e5d7a' },
  { x: 38, z: 11.4, umbrella: '#c89b4b' },
  { x: -50, z: -11.4, umbrella: '#4b7a5e' },
  { x: 34, z: -11.4, umbrella: '#b85442' },
  { x: 92, z: 11.4, umbrella: '#2e5d7a' },
  { x: -92, z: 11.4, umbrella: '#c89b4b' },
]

const KIOSK_SPECS: { x: number; z: number; rot: number; awning: string; sign: string }[] = [
  { x: -18, z: 56.5, rot: 0, awning: '#b84b3e', sign: '#ffd58a' },
  { x: 18, z: 56.5, rot: 0, awning: '#2e6a80', sign: '#7ce8ff' },
  { x: -44, z: -11.8, rot: Math.PI, awning: '#4c7b5c', sign: '#b0ffcf' },
  { x: 46, z: 11.8, rot: 0, awning: '#b6853c', sign: '#ffe09e' },
  { x: 88, z: -11.8, rot: Math.PI, awning: '#5b528c', sign: '#c8beff' },
  { x: -88, z: -11.8, rot: Math.PI, awning: '#9e5344', sign: '#ffd0a6' },
]

const TOTEM_SPECS: { x: number; z: number; accent: string }[] = [
  { x: -32, z: 10.1, accent: '#79e3f2' },
  { x: 32, z: -10.1, accent: '#79e3f2' },
  { x: -74, z: 10.1, accent: '#f2c97b' },
  { x: 74, z: -10.1, accent: '#b0a0ff' },
  { x: -112, z: 10.1, accent: '#f2c97b' },
  { x: 112, z: -10.1, accent: '#b0a0ff' },
  { x: 148, z: 10.1, accent: '#b0a0ff' },
  { x: -148, z: -10.1, accent: '#f2c97b' },
]

const PLANTER_POSITIONS: [number, number][] = [
  [-20, 10.2],
  [-4, 10.2],
  [16, 10.2],
  [-16, -10.2],
  [8, -10.2],
  [22, -10.2],
  [-60, 10.2],
  [60, -10.2],
  [-104, -10.2],
  [104, 10.2],
]

const BIRD_FLOCKS = [
  { cx: 0, cz: 63, radius: 16, y: 19, speed: 0.48, phase: 0.2 },
  { cx: 0, cz: 63, radius: 19, y: 21.5, speed: 0.44, phase: 1.4 },
  { cx: 0, cz: 63, radius: 14, y: 17.5, speed: 0.52, phase: 2.8 },
  { cx: 0, cz: -94, radius: 18, y: 22, speed: 0.42, phase: 0.8 },
  { cx: 0, cz: -94, radius: 22, y: 24.5, speed: 0.39, phase: 2.1 },
  { cx: 0, cz: -94, radius: 15, y: 20, speed: 0.46, phase: 4.0 },
  { cx: -45, cz: 10, radius: 24, y: 26, speed: 0.36, phase: 1.1 },
  { cx: 55, cz: -12, radius: 26, y: 27, speed: 0.38, phase: 3.5 },
]

function CafeSet({ x, z, umbrella, day }: { x: number; z: number; umbrella: string; day: boolean }) {
  return (
    <group position={[x, 0.04, z]}>
      {/* Round bistro table */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.74, 8]} />
        <meshStandardMaterial color="#2a3338" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.76, 0]} castShadow>
        <cylinderGeometry args={[0.56, 0.54, 0.05, 14]} />
        <meshStandardMaterial color="#d8cfc0" roughness={0.62} />
      </mesh>
      {/* Warm tabletop lantern */}
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.12, 8]} />
        <meshBasicMaterial color={day ? '#f5e8cc' : '#ffcf82'} toneMapped={false} />
      </mesh>
      {/* Umbrella pole & canopy */}
      <mesh position={[0, 1.48, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 1.45, 6]} />
        <meshStandardMaterial color="#4a555c" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.22, 0]} castShadow>
        <coneGeometry args={[1.18, 0.42, 8]} />
        <meshStandardMaterial color={umbrella} roughness={0.82} side={THREE.DoubleSide} />
      </mesh>
      {/* 3 surrounding chairs */}
      {[0, 2.1, 4.2].map((ang, idx) => (
        <group key={idx} position={[Math.cos(ang) * 0.78, 0, Math.sin(ang) * 0.78]} rotation={[0, -ang + Math.PI / 2, 0]}>
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.36, 0.05, 0.36]} />
            <meshStandardMaterial color="#5c4635" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.64, -0.15]}>
            <boxGeometry args={[0.36, 0.42, 0.045]} />
            <meshStandardMaterial color="#5c4635" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.21, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.42, 6]} />
            <meshStandardMaterial color="#2a3338" metalness={0.65} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function StreetKiosk({
  x,
  z,
  rot,
  awning,
  sign,
  day,
}: {
  x: number
  z: number
  rot: number
  awning: string
  sign: string
  day: boolean
}) {
  return (
    <group position={[x, 0.04, z]} rotation={[0, rot, 0]}>
      {/* Main kiosk booth */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 2.3, 1.7]} />
        <meshStandardMaterial color={day ? '#cad2d6' : '#26333b'} roughness={0.55} metalness={0.32} />
      </mesh>
      {/* Illuminated serving window & counter */}
      <mesh position={[0, 1.32, 0.86]}>
        <boxGeometry args={[2.2, 0.92, 0.05]} />
        <meshStandardMaterial
          color="#162833"
          emissive={sign}
          emissiveIntensity={day ? 0.35 : 0.95}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.85, 1.02]}>
        <boxGeometry args={[2.4, 0.09, 0.42]} />
        <meshStandardMaterial color="#7d6045" roughness={0.72} />
      </mesh>
      {/* Slanted awning canopy */}
      <mesh position={[0, 2.02, 1.18]} rotation={[0.36, 0, 0]} castShadow>
        <boxGeometry args={[2.95, 0.07, 0.92]} />
        <meshStandardMaterial color={awning} roughness={0.8} />
      </mesh>
      {/* Rooftop menu sign */}
      <mesh position={[0, 2.48, 0.55]}>
        <boxGeometry args={[2.1, 0.38, 0.14]} />
        <meshStandardMaterial
          color="#151d24"
          emissive={sign}
          emissiveIntensity={day ? 0.28 : 1.15}
          roughness={0.3}
        />
      </mesh>
    </group>
  )
}

function UrbanTotem({ x, z, accent, day }: { x: number; z: number; accent: string; day: boolean }) {
  return (
    <group position={[x, 0.04, z]}>
      <mesh position={[0, 1.65, 0]} castShadow>
        <boxGeometry args={[0.92, 3.3, 0.24]} />
        <meshStandardMaterial color="#1a242b" roughness={0.36} metalness={0.72} />
      </mesh>
      {[-0.13, 0.13].map((oz) => (
        <mesh key={oz} position={[0, 1.82, oz]}>
          <planeGeometry args={[0.74, 2.15]} />
          <meshStandardMaterial
            color="#0b1a24"
            emissive={accent}
            emissiveIntensity={day ? 0.35 : 1.1}
            roughness={0.18}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

function GlidingBirds() {
  const birdsRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    if (!birdsRef.current) return
    const t = clock.elapsedTime
    birdsRef.current.children.forEach((bird, idx) => {
      const cfg = BIRD_FLOCKS[idx]
      const a = t * cfg.speed + cfg.phase
      bird.position.set(
        cfg.cx + Math.cos(a) * cfg.radius,
        cfg.y + Math.sin(a * 2.2) * 1.1,
        cfg.cz + Math.sin(a) * cfg.radius,
      )
      bird.rotation.y = -a
      const flap = Math.sin(t * 9.5 + idx * 1.7) * 0.45
      if (bird.children[0]) bird.children[0].rotation.z = flap
      if (bird.children[1]) bird.children[1].rotation.z = -flap
    })
  })

  return (
    <group ref={birdsRef}>
      {BIRD_FLOCKS.map((cfg, idx) => (
        <group key={idx} position={[cfg.cx + cfg.radius, cfg.y, cfg.cz]}>
          <mesh position={[-0.22, 0, 0]}>
            <boxGeometry args={[0.42, 0.025, 0.16]} />
            <meshStandardMaterial color="#dfe6ea" roughness={0.8} />
          </mesh>
          <mesh position={[0.22, 0, 0]}>
            <boxGeometry args={[0.42, 0.025, 0.16]} />
            <meshStandardMaterial color="#dfe6ea" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function UrbanLifeExtras({ day }: { day: boolean }) {
  return (
    <group>
      {CAFE_CLUSTERS.map((cafe, idx) => (
        <CafeSet key={`cafe-${idx}`} x={cafe.x} z={cafe.z} umbrella={cafe.umbrella} day={day} />
      ))}

      {KIOSK_SPECS.map((kiosk, idx) => (
        <StreetKiosk
          key={`kiosk-${idx}`}
          x={kiosk.x}
          z={kiosk.z}
          rot={kiosk.rot}
          awning={kiosk.awning}
          sign={kiosk.sign}
          day={day}
        />
      ))}

      {TOTEM_SPECS.map((totem, idx) => (
        <UrbanTotem key={`totem-${idx}`} x={totem.x} z={totem.z} accent={totem.accent} day={day} />
      ))}

      {/* Lush curbside flower planters along the main avenue */}
      {PLANTER_POSITIONS.map(([px, pz], idx) => (
        <group key={`planter-${idx}`} position={[px, 0.04, pz]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <boxGeometry args={[1.9, 0.48, 0.72]} />
            <meshStandardMaterial color={day ? '#7c868a' : '#2d3940'} roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[1.68, 0.3, 0.52]} />
            <meshStandardMaterial color={day ? '#3f7c54' : '#214d3d'} roughness={0.9} />
          </mesh>
          {[-0.52, 0, 0.52].map((fx, fIdx) => (
            <mesh key={`fl-${fIdx}`} position={[fx, 0.74, 0]}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshStandardMaterial
                color={['#e67365', '#f2c96b', '#d988b9'][(idx + fIdx) % 3]}
                roughness={0.8}
              />
            </mesh>
          ))}
        </group>
      ))}

      <GlidingBirds />
    </group>
  )
}
