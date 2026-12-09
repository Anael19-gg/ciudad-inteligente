import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const CAFE_CLUSTERS: { x: number; z: number; umbrella: string }[] = [
  // Central Plaza open clear pockets (verified clear of fountain, walkways, planters & solar pergola)
  { x: -13.2, z: 57.2, umbrella: '#b85442' },
  { x: -13.2, z: 68.6, umbrella: '#2e5d7a' },
  { x: -18.2, z: 68.6, umbrella: '#c89b4b' },
  { x: 13.2, z: 68.6, umbrella: '#4b7a5e' },
  { x: 18.2, z: 68.6, umbrella: '#b85442' },
  // Main Avenue clear sidewalk pockets (verified clear of bus stops, trees & street lamps)
  { x: -55, z: 12.2, umbrella: '#b85442' },
  { x: -46, z: 12.2, umbrella: '#d1b78a' },
  { x: 31, z: 12.2, umbrella: '#2e5d7a' },
  { x: 56, z: 12.2, umbrella: '#c89b4b' },
  { x: -55, z: -12.2, umbrella: '#4b7a5e' },
  { x: 31, z: -12.2, umbrella: '#b85442' },
  { x: 92, z: 12.2, umbrella: '#2e5d7a' },
  { x: -92, z: 12.2, umbrella: '#c89b4b' },
]

const KIOSK_SPECS: { x: number; z: number; rot: number; awning: string; sign: string }[] = [
  // Central Plaza west-north open pocket (far from SolarPergola at x=16, z=56)
  { x: -17.8, z: 56.8, rot: 0, awning: '#b84b3e', sign: '#ffd58a' },
  // Avenue sidewalk pockets clear of bus stops & buildings
  { x: -32, z: -12.4, rot: Math.PI, awning: '#4c7b5c', sign: '#b0ffcf' },
  { x: 48, z: 12.4, rot: 0, awning: '#b6853c', sign: '#ffe09e' },
  { x: 88, z: -12.4, rot: Math.PI, awning: '#5b528c', sign: '#c8beff' },
  { x: -88, z: -12.4, rot: Math.PI, awning: '#9e5344', sign: '#ffd0a6' },
]

const TOTEM_SPECS: { x: number; z: number; accent: string }[] = [
  { x: -34, z: 10.2, accent: '#79e3f2' },
  { x: 34, z: -10.2, accent: '#79e3f2' },
  { x: -74, z: 10.2, accent: '#f2c97b' },
  { x: 74, z: -10.2, accent: '#b0a0ff' },
  { x: -112, z: 10.2, accent: '#f2c97b' },
  { x: 112, z: -10.2, accent: '#b0a0ff' },
  { x: 148, z: 10.2, accent: '#b0a0ff' },
  { x: -148, z: -10.2, accent: '#f2c97b' },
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

function GlidingBirds() {
  const birdsRef = useRef<THREE.Group>(null)
  const wingGeo = useMemo(() => new THREE.BoxGeometry(0.42, 0.025, 0.16), [])
  const wingMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#dfe6ea', roughness: 0.8 }), [])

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
          <mesh position={[-0.22, 0, 0]} geometry={wingGeo} material={wingMat} />
          <mesh position={[0.22, 0, 0]} geometry={wingGeo} material={wingMat} />
        </group>
      ))}
    </group>
  )
}

export function UrbanLifeExtras({ day }: { day: boolean }) {
  // Shared memoized geometries & materials for high-FPS rendering
  const shared = useMemo(
    () => ({
      tableLegGeo: new THREE.CylinderGeometry(0.04, 0.05, 0.74, 6),
      tableTopGeo: new THREE.CylinderGeometry(0.56, 0.54, 0.05, 12),
      lanternGeo: new THREE.CylinderGeometry(0.055, 0.065, 0.12, 6),
      poleGeo: new THREE.CylinderGeometry(0.025, 0.025, 1.45, 6),
      umbrellaGeo: new THREE.ConeGeometry(1.18, 0.42, 8),
      chairSeatGeo: new THREE.BoxGeometry(0.36, 0.05, 0.36),
      chairBackGeo: new THREE.BoxGeometry(0.36, 0.42, 0.045),
      chairLegGeo: new THREE.CylinderGeometry(0.03, 0.04, 0.42, 6),
      kioskBodyGeo: new THREE.BoxGeometry(2.8, 2.3, 1.7),
      kioskWinGeo: new THREE.BoxGeometry(2.2, 0.92, 0.05),
      kioskCounterGeo: new THREE.BoxGeometry(2.4, 0.09, 0.42),
      kioskAwningGeo: new THREE.BoxGeometry(2.95, 0.07, 0.92),
      kioskSignGeo: new THREE.BoxGeometry(2.1, 0.38, 0.14),
      totemBodyGeo: new THREE.BoxGeometry(0.92, 3.3, 0.24),
      totemScreenGeo: new THREE.PlaneGeometry(0.74, 2.15),
      planterBoxGeo: new THREE.BoxGeometry(1.9, 0.48, 0.72),
      planterBushGeo: new THREE.BoxGeometry(1.68, 0.3, 0.52),
      flowerGeo: new THREE.SphereGeometry(0.11, 6, 6),
      darkMetalMat: new THREE.MeshStandardMaterial({ color: '#2a3338', metalness: 0.7, roughness: 0.35 }),
      poleMetalMat: new THREE.MeshStandardMaterial({ color: '#4a555c', metalness: 0.7, roughness: 0.35 }),
      tableMat: new THREE.MeshStandardMaterial({ color: '#d8cfc0', roughness: 0.62 }),
      woodMat: new THREE.MeshStandardMaterial({ color: '#5c4635', roughness: 0.78 }),
      counterMat: new THREE.MeshStandardMaterial({ color: '#7d6045', roughness: 0.72 }),
      totemMat: new THREE.MeshStandardMaterial({ color: '#1a242b', roughness: 0.36, metalness: 0.72 }),
      flowerMats: [
        new THREE.MeshStandardMaterial({ color: '#e67365', roughness: 0.8 }),
        new THREE.MeshStandardMaterial({ color: '#f2c96b', roughness: 0.8 }),
        new THREE.MeshStandardMaterial({ color: '#d988b9', roughness: 0.8 }),
      ],
    }),
    [],
  )

  const dayMats = useMemo(
    () => ({
      lanternMat: new THREE.MeshBasicMaterial({ color: day ? '#f5e8cc' : '#ffcf82', toneMapped: false }),
      kioskMat: new THREE.MeshStandardMaterial({
        color: day ? '#cad2d6' : '#26333b',
        roughness: 0.55,
        metalness: 0.32,
      }),
      planterMat: new THREE.MeshStandardMaterial({ color: day ? '#7c868a' : '#2d3940', roughness: 0.82 }),
      bushMat: new THREE.MeshStandardMaterial({ color: day ? '#3f7c54' : '#214d3d', roughness: 0.9 }),
    }),
    [day],
  )

  return (
    <group>
      {CAFE_CLUSTERS.map((cafe, idx) => (
        <group key={`cafe-${idx}`} position={[cafe.x, 0.04, cafe.z]}>
          <mesh position={[0, 0.38, 0]} geometry={shared.tableLegGeo} material={shared.darkMetalMat} />
          <mesh position={[0, 0.76, 0]} geometry={shared.tableTopGeo} material={shared.tableMat} />
          <mesh position={[0, 0.84, 0]} geometry={shared.lanternGeo} material={dayMats.lanternMat} />
          <mesh position={[0, 1.48, 0]} geometry={shared.poleGeo} material={shared.poleMetalMat} />
          <mesh position={[0, 2.22, 0]} geometry={shared.umbrellaGeo}>
            <meshStandardMaterial color={cafe.umbrella} roughness={0.82} side={THREE.DoubleSide} />
          </mesh>
          {[0, 2.1, 4.2].map((ang, cIdx) => (
            <group key={cIdx} position={[Math.cos(ang) * 0.78, 0, Math.sin(ang) * 0.78]} rotation={[0, -ang + Math.PI / 2, 0]}>
              <mesh position={[0, 0.42, 0]} geometry={shared.chairSeatGeo} material={shared.woodMat} />
              <mesh position={[0, 0.64, -0.15]} geometry={shared.chairBackGeo} material={shared.woodMat} />
              <mesh position={[0, 0.21, 0]} geometry={shared.chairLegGeo} material={shared.darkMetalMat} />
            </group>
          ))}
        </group>
      ))}

      {KIOSK_SPECS.map((kiosk, idx) => (
        <group key={`kiosk-${idx}`} position={[kiosk.x, 0.04, kiosk.z]} rotation={[0, kiosk.rot, 0]}>
          <mesh position={[0, 1.15, 0]} geometry={shared.kioskBodyGeo} material={dayMats.kioskMat} />
          <mesh position={[0, 1.32, 0.86]} geometry={shared.kioskWinGeo}>
            <meshStandardMaterial
              color="#162833"
              emissive={kiosk.sign}
              emissiveIntensity={day ? 0.35 : 0.95}
              roughness={0.2}
            />
          </mesh>
          <mesh position={[0, 0.85, 1.02]} geometry={shared.kioskCounterGeo} material={shared.counterMat} />
          <mesh position={[0, 2.02, 1.18]} rotation={[0.36, 0, 0]} geometry={shared.kioskAwningGeo}>
            <meshStandardMaterial color={kiosk.awning} roughness={0.8} />
          </mesh>
          <mesh position={[0, 2.48, 0.55]} geometry={shared.kioskSignGeo}>
            <meshStandardMaterial
              color="#151d24"
              emissive={kiosk.sign}
              emissiveIntensity={day ? 0.28 : 1.15}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      {TOTEM_SPECS.map((totem, idx) => (
        <group key={`totem-${idx}`} position={[totem.x, 0.04, totem.z]}>
          <mesh position={[0, 1.65, 0]} geometry={shared.totemBodyGeo} material={shared.totemMat} />
          {[-0.13, 0.13].map((oz) => (
            <mesh key={oz} position={[0, 1.82, oz]} geometry={shared.totemScreenGeo}>
              <meshStandardMaterial
                color="#0b1a24"
                emissive={totem.accent}
                emissiveIntensity={day ? 0.35 : 1.1}
                roughness={0.18}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      ))}

      {PLANTER_POSITIONS.map(([px, pz], idx) => (
        <group key={`planter-${idx}`} position={[px, 0.04, pz]}>
          <mesh position={[0, 0.24, 0]} geometry={shared.planterBoxGeo} material={dayMats.planterMat} />
          <mesh position={[0, 0.56, 0]} geometry={shared.planterBushGeo} material={dayMats.bushMat} />
          {[-0.52, 0, 0.52].map((fx, fIdx) => (
            <mesh
              key={`fl-${fIdx}`}
              position={[fx, 0.74, 0]}
              geometry={shared.flowerGeo}
              material={shared.flowerMats[(idx + fIdx) % 3]}
            />
          ))}
        </group>
      ))}

      <GlidingBirds />
    </group>
  )
}
