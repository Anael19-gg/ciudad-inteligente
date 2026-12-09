import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

type Point2 = [number, number]

interface WalkRoute {
  points: Point2[]
  lengths: number[]
  total: number
}

function makeWalkerRoute(points: Point2[]): WalkRoute {
  const lengths: number[] = []
  let total = 0
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    lengths.push(length)
    total += length
  }
  return { points, lengths, total }
}

function walkAt(route: WalkRoute, distance: number) {
  let s = ((distance % route.total) + route.total) % route.total
  let index = 0
  while (s > route.lengths[index] && index < route.points.length - 1) {
    s -= route.lengths[index]
    index += 1
  }
  const a = route.points[index]
  const b = route.points[(index + 1) % route.points.length]
  const length = route.lengths[index] || 1
  const t = s / length
  return {
    x: a[0] + (b[0] - a[0]) * t,
    z: a[1] + (b[1] - a[1]) * t,
    tx: (b[0] - a[0]) / length,
    tz: (b[1] - a[1]) / length,
  }
}

const SOUTH_WALK = makeWalkerRoute([
  [-220, 11.7],
  [220, 11.7],
  [220, 9.7],
  [-220, 9.7],
])
const NORTH_WALK = makeWalkerRoute([
  [220, -11.7],
  [-220, -11.7],
  [-220, -9.7],
  [220, -9.7],
])
const WEST_WALK = makeWalkerRoute([
  [-170, 80],
  [-152, 80],
  [-152, 92],
  [-170, 92],
])
const EAST_WALK = makeWalkerRoute([
  [106, 54],
  [174, 54],
  [174, 104],
  [106, 104],
])
const C_HOMES_WALK = makeWalkerRoute([
  [-134, 10.5],
  [-105, 10.5],
  [-105, 42],
  [-134, 42],
])
const C_WORKS_WALK = makeWalkerRoute([
  [-134, -12],
  [-134, -42],
  [-106, -42],
  [-106, -12],
])
const B_TOWERS_WALK = makeWalkerRoute([
  [108, 10.5],
  [136, 10.5],
  [136, 44],
  [108, 44],
])
const B_SOUTH_WALK = makeWalkerRoute([
  [134, -12],
  [134, -42.5],
  [106, -42.5],
  [106, -12],
])
const A_NORTH_WALK = makeWalkerRoute([
  [-56, 56],
  [56, 56],
  [56, 72],
  [-56, 72],
])
const A_SOUTH_WALK = makeWalkerRoute([
  [56, -56],
  [-56, -56],
  [-56, -72],
  [56, -72],
])
const C_LAKE_WALK = makeWalkerRoute([
  [-163, 61],
  [-146.5, 61],
  [-146.5, 73],
  [-163, 73],
])
const A_POND_WALK = makeWalkerRoute([
  [34, 94],
  [54, 94],
  [54, 105],
  [34, 105],
])
const B_POND_WALK = makeWalkerRoute([
  [83, 23],
  [87, 23],
  [87, 37],
  [83, 37],
])
const SCHOOL_WALK = makeWalkerRoute([
  [-95, 55],
  [-77, 55],
  [-77, 69],
  [-95, 69],
])
const CLINIC_WALK = makeWalkerRoute([
  [78, 88],
  [94, 88],
  [94, 104],
  [78, 104],
])
const MARKET_WALK = makeWalkerRoute([
  [-52, -57],
  [-35, -57],
  [-35, -71],
  [-52, -71],
])
const FOREST_WALK = makeWalkerRoute([
  [-18, -86],
  [18, -86],
  [18, -98],
  [-18, -98],
])
const PLAZA_WALK = makeWalkerRoute([
  [-20, 54],
  [20, 54],
  [20, 72],
  [-20, 72],
])
const HUB_WALK = makeWalkerRoute([
  [-20, -54],
  [20, -54],
  [20, -72],
  [-20, -72],
])

interface PersonColors {
  coat: string
  trousers: string
  skin: string
  hair: string
}

function PersonModel({
  colors,
  vader = false,
  phase = 0,
}: {
  colors: PersonColors
  vader?: boolean
  phase?: number
}) {
  const leftLeg = useRef<THREE.Group>(null)
  const rightLeg = useRef<THREE.Group>(null)
  const leftArm = useRef<THREE.Group>(null)
  const rightArm = useRef<THREE.Group>(null)
  const body = useRef<THREE.Group>(null)
  const cape = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const time = clock.elapsedTime * 2.6 + phase
    const swing = Math.sin(time) * 0.34
    if (leftLeg.current) leftLeg.current.rotation.x = swing
    if (rightLeg.current) rightLeg.current.rotation.x = -swing
    if (leftArm.current) leftArm.current.rotation.x = -swing * 0.7
    if (rightArm.current) rightArm.current.rotation.x = swing * 0.7
    if (body.current) body.current.position.y = Math.abs(Math.sin(time)) * 0.025
    if (cape.current) {
      cape.current.rotation.z = Math.sin(time * 0.6) * 0.035
      cape.current.rotation.x = Math.sin(time * 0.45 + 1) * 0.03
    }
  })

  if (vader) {
    return (
      <group>
        <group ref={body}>
          {/* Quilted leather undersuit & sculpted chest armor */}
          <mesh position={[0, 1.04, 0]} castShadow>
            <boxGeometry args={[0.42, 0.8, 0.3]} />
            <meshStandardMaterial color="#111419" roughness={0.62} metalness={0.25} />
          </mesh>
          {/* Curved glossy gunmetal/black breastplate */}
          <mesh position={[0, 1.29, 0.01]} castShadow>
            <boxGeometry args={[0.56, 0.34, 0.37]} />
            <meshPhysicalMaterial color="#151920" roughness={0.22} metalness={0.72} clearcoat={0.8} clearcoatRoughness={0.18} />
          </mesh>
          {/* Iconic alternating silver/black shoulder armor stripes */}
          {[-0.18, -0.09, 0.09, 0.18].map((x, idx) => (
            <mesh key={`stripe-${x}`} position={[x, 1.445, 0.01]}>
              <boxGeometry args={[0.042, 0.03, 0.38]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#5c6670' : '#14171c'} roughness={0.28} metalness={0.82} />
            </mesh>
          ))}
          {/* Sculpted shoulder pauldrons */}
          {[-0.35, 0.35].map((x) => (
            <group key={x} position={[x, 1.38, 0]} rotation={[0, 0, x < 0 ? 0.36 : -0.36]}>
              <mesh castShadow>
                <boxGeometry args={[0.22, 0.14, 0.42]} />
                <meshPhysicalMaterial color="#12151a" roughness={0.2} metalness={0.75} clearcoat={0.85} />
              </mesh>
              <mesh position={[0, 0.075, 0]}>
                <boxGeometry args={[0.16, 0.025, 0.38]} />
                <meshStandardMaterial color="#4b545e" roughness={0.3} metalness={0.8} />
              </mesh>
            </group>
          ))}
          {/* Silver cape clasp & chain */}
          {[-0.22, 0.22].map((x) => (
            <mesh key={`clasp-${x}`} position={[x, 1.46, 0.175]}>
              <cylinderGeometry args={[0.028, 0.028, 0.03, 10]} />
              <meshStandardMaterial color="#9aa6b0" roughness={0.2} metalness={0.92} />
            </mesh>
          ))}
          <mesh position={[0, 1.45, 0.18]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
            <meshStandardMaterial color="#87949e" roughness={0.24} metalness={0.9} />
          </mesh>

          {/* Detailed backlit life-support chest control box */}
          <mesh position={[0, 1.24, 0.2]}>
            <boxGeometry args={[0.21, 0.22, 0.055]} />
            <meshStandardMaterial color="#0c0f13" roughness={0.35} metalness={0.68} />
          </mesh>
          {/* Metallic coin slots & toggle bars */}
          {[-0.06, 0.06].map((x) => (
            <mesh key={`bar-${x}`} position={[x, 1.29, 0.23]}>
              <boxGeometry args={[0.045, 0.018, 0.016]} />
              <meshStandardMaterial color="#8f9ca6" roughness={0.25} metalness={0.88} />
            </mesh>
          ))}
          {[
            ['#ff4840', 1.31, -0.055],
            ['#47b5ff', 1.25, -0.055],
            ['#5be896', 1.19, -0.055],
            ['#f0f6ff', 1.25, 0.055],
            ['#ff4840', 1.19, 0.055],
          ].map(([color, y, x], idx) => (
            <mesh key={`led-${idx}`} position={[Number(x), Number(y), 0.23]}>
              <boxGeometry args={[0.032, 0.026, 0.018]} />
              <meshBasicMaterial color={String(color)} toneMapped={false} />
            </mesh>
          ))}

          {/* Armored neck seal */}
          <mesh position={[0, 1.48, 0]}>
            <cylinderGeometry args={[0.1, 0.125, 0.15, 14]} />
            <meshStandardMaterial color="#181c23" roughness={0.45} metalness={0.45} />
          </mesh>

          {/* Belt, buckle & illuminated belt control boxes */}
          <mesh position={[0, 0.72, 0]}>
            <boxGeometry args={[0.47, 0.13, 0.35]} />
            <meshStandardMaterial color="#14181e" roughness={0.42} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.72, 0.185]}>
            <boxGeometry args={[0.12, 0.12, 0.03]} />
            <meshStandardMaterial color="#8895a0" roughness={0.22} metalness={0.9} />
          </mesh>
          {[-0.18, 0.18].map((x) => (
            <group key={`beltbox-${x}`} position={[x, 0.72, 0.185]}>
              <mesh>
                <boxGeometry args={[0.095, 0.1, 0.04]} />
                <meshStandardMaterial color="#1e242c" roughness={0.35} metalness={0.68} />
              </mesh>
              <mesh position={[0, 0.015, 0.022]}>
                <boxGeometry args={[0.04, 0.018, 0.008]} />
                <meshBasicMaterial color={x < 0 ? '#5ad4ff' : '#ff5a50'} toneMapped={false} />
              </mesh>
            </group>
          ))}
          {/* Inner pleated tunic / tabard */}
          <mesh position={[0, 0.47, 0.155]} rotation={[0.05, 0, 0]}>
            <boxGeometry args={[0.28, 0.5, 0.04]} />
            <meshStandardMaterial color="#0b0d11" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.47, -0.155]} rotation={[-0.05, 0, 0]}>
            <boxGeometry args={[0.42, 0.52, 0.04]} />
            <meshStandardMaterial color="#0f1218" roughness={0.88} />
          </mesh>

          {/* Iconic sculpted obsidian Darth Vader helmet & mask */}
          <group position={[0, 1.66, 0]}>
            {/* Glossy obsidian upper dome */}
            <mesh position={[0, 0.06, -0.01]} scale={[1.02, 0.94, 1.06]} castShadow>
              <sphereGeometry args={[0.195, 22, 18]} />
              <meshPhysicalMaterial color="#0b0d12" roughness={0.1} metalness={0.78} clearcoat={1} clearcoatRoughness={0.06} />
            </mesh>
            {/* Central helmet ridge crest */}
            <mesh position={[0, 0.15, 0.02]}>
              <boxGeometry args={[0.036, 0.14, 0.34]} />
              <meshPhysicalMaterial color="#101319" roughness={0.12} metalness={0.8} clearcoat={1} />
            </mesh>
            {/* Flared Samurai-style lower helmet skirt */}
            <mesh position={[0, -0.05, -0.02]} rotation={[0.06, 0, 0]} castShadow>
              <cylinderGeometry args={[0.195, 0.275, 0.24, 22, 1, true, Math.PI * 0.18, Math.PI * 1.64]} />
              <meshPhysicalMaterial
                color="#0c0f14"
                roughness={0.12}
                metalness={0.78}
                clearcoat={1}
                clearcoatRoughness={0.08}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* Sculpted brow overhang */}
            <mesh position={[0, 0.03, 0.145]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.31, 0.055, 0.12]} />
              <meshPhysicalMaterial color="#0e1117" roughness={0.14} metalness={0.76} clearcoat={1} />
            </mesh>
            {/* Faceplate mask */}
            <mesh position={[0, -0.06, 0.13]} rotation={[-0.1, 0, 0]}>
              <boxGeometry args={[0.25, 0.22, 0.13]} />
              <meshPhysicalMaterial color="#10131a" roughness={0.18} metalness={0.72} clearcoat={0.9} />
            </mesh>
            {/* Dark glossy obsidian/amber eye lenses (film-accurate, not red balls) */}
            {[-0.068, 0.068].map((x) => (
              <mesh key={`lens-${x}`} position={[x, -0.015, 0.195]} rotation={[0, x < 0 ? -0.18 : 0.18, x < 0 ? 0.1 : -0.1]}>
                <sphereGeometry args={[0.044, 14, 12]} />
                <meshPhysicalMaterial color="#181210" roughness={0.06} metalness={0.9} clearcoat={1} />
              </mesh>
            ))}
            {/* Sculpted cheek bones */}
            {[-0.105, 0.105].map((x) => (
              <mesh key={`cheek-${x}`} position={[x, -0.085, 0.175]} rotation={[0, x < 0 ? 0.32 : -0.32, 0]}>
                <boxGeometry args={[0.085, 0.11, 0.045]} />
                <meshPhysicalMaterial color="#1c212a" roughness={0.22} metalness={0.74} clearcoat={0.8} />
              </mesh>
            ))}
            {/* Triangular vocoder respirator mouth grille */}
            <mesh position={[0, -0.12, 0.2]} rotation={[0.2, 0, 0]}>
              <coneGeometry args={[0.095, 0.15, 3]} />
              <meshStandardMaterial color="#090b0f" roughness={0.35} metalness={0.65} />
            </mesh>
            {/* Metallic vertical respirator grille bars */}
            {[-0.04, -0.02, 0, 0.02, 0.04].map((gx) => (
              <mesh key={`grille-${gx}`} position={[gx, -0.135, 0.238]}>
                <boxGeometry args={[0.008, 0.065, 0.012]} />
                <meshStandardMaterial color="#87939c" roughness={0.28} metalness={0.88} />
              </mesh>
            ))}
            {/* Twin metallic chin tusks */}
            {[-0.075, 0.075].map((tx) => (
              <mesh key={`tusk-${tx}`} position={[tx, -0.155, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.014, 0.045, 8]} />
                <meshStandardMaterial color="#9aa6b0" roughness={0.22} metalness={0.92} />
              </mesh>
            ))}
          </group>

          {/* Flowing multi-layered cape */}
          <group ref={cape} position={[0, 1.44, -0.17]}>
            {[
              { y: -0.26, w: 0.64, h: 0.56, z: -0.02 },
              { y: -0.74, w: 0.78, h: 0.58, z: -0.07 },
              { y: -1.18, w: 0.92, h: 0.46, z: -0.13 },
            ].map((panel, index) => (
              <mesh key={index} position={[0, panel.y, panel.z]} rotation={[0.05 + index * 0.04, 0, 0]} castShadow>
                <boxGeometry args={[panel.w, panel.h, 0.032]} />
                <meshStandardMaterial color="#0b0d12" roughness={0.92} metalness={0.05} side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>

          {/* Armored legs & glossy boots */}
          {[
            { x: -0.13, ref: leftLeg },
            { x: 0.13, ref: rightLeg },
          ].map((leg) => (
            <group key={leg.x} ref={leg.ref} position={[leg.x, 0.72, 0]}>
              <mesh position={[0, -0.18, 0]}>
                <boxGeometry args={[0.17, 0.38, 0.18]} />
                <meshStandardMaterial color="#14181e" roughness={0.62} />
              </mesh>
              <mesh position={[0, -0.45, 0.015]}>
                <boxGeometry args={[0.18, 0.18, 0.2]} />
                <meshPhysicalMaterial color="#141820" roughness={0.2} metalness={0.7} clearcoat={0.8} />
              </mesh>
              <mesh position={[0, -0.65, 0]}>
                <cylinderGeometry args={[0.08, 0.085, 0.28, 12]} />
                <meshPhysicalMaterial color="#0e1116" roughness={0.22} metalness={0.65} clearcoat={0.75} />
              </mesh>
              <mesh position={[0, -0.8, 0.05]}>
                <boxGeometry args={[0.16, 0.11, 0.26]} />
                <meshPhysicalMaterial color="#0a0c10" roughness={0.18} metalness={0.55} clearcoat={0.85} />
              </mesh>
            </group>
          ))}

          {/* Armored arms, gauntlets & Sith crimson lightsaber */}
          {[
            { x: -0.32, ref: leftArm, tilt: 0.12 },
            { x: 0.32, ref: rightArm, tilt: -0.12 },
          ].map((arm) => (
            <group key={arm.x} ref={arm.ref} position={[arm.x, 1.34, 0]} rotation={[0, 0, arm.tilt]}>
              <mesh position={[0, -0.2, 0]}>
                <boxGeometry args={[0.14, 0.38, 0.16]} />
                <meshStandardMaterial color="#0e1015" roughness={0.65} />
              </mesh>
              <mesh position={[0, -0.42, 0.01]}>
                <boxGeometry args={[0.16, 0.13, 0.18]} />
                <meshPhysicalMaterial color="#151921" roughness={0.24} metalness={0.7} clearcoat={0.75} />
              </mesh>
              <mesh position={[0, -0.58, 0.02]}>
                <boxGeometry args={[0.13, 0.26, 0.15]} />
                <meshStandardMaterial color="#11141a" roughness={0.55} metalness={0.35} />
              </mesh>
              <mesh position={[0, -0.75, 0.05]}>
                <boxGeometry args={[0.145, 0.13, 0.18]} />
                <meshPhysicalMaterial color="#0e1117" roughness={0.28} metalness={0.55} clearcoat={0.6} />
              </mesh>
              {arm.x > 0 && (
                <group position={[0, -0.78, 0.1]} rotation={[0.14, 0, -0.16]}>
                  {/* Detailed Vader black-and-chrome hilt */}
                  <mesh>
                    <cylinderGeometry args={[0.04, 0.046, 0.32, 14]} />
                    <meshStandardMaterial color="#c4cfd4" metalness={0.92} roughness={0.18} />
                  </mesh>
                  <mesh position={[0, -0.05, 0]}>
                    <cylinderGeometry args={[0.049, 0.049, 0.14, 14]} />
                    <meshStandardMaterial color="#12151a" metalness={0.4} roughness={0.75} />
                  </mesh>
                  <mesh position={[0, 0.17, 0]}>
                    <cylinderGeometry args={[0.056, 0.044, 0.09, 14]} />
                    <meshStandardMaterial color="#151a20" metalness={0.8} roughness={0.24} />
                  </mesh>
                  {/* Fierce multi-layered crimson plasma blade */}
                  <mesh position={[0, 0.78, 0]}>
                    <cylinderGeometry args={[0.017, 0.021, 1.28, 12]} />
                    <meshBasicMaterial color="#fff4f4" toneMapped={false} />
                  </mesh>
                  <mesh position={[0, 0.78, 0]}>
                    <cylinderGeometry args={[0.048, 0.056, 1.3, 14]} />
                    <meshBasicMaterial
                      color="#ff2e2e"
                      toneMapped={false}
                      transparent
                      opacity={0.78}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh position={[0, 0.78, 0]}>
                    <cylinderGeometry args={[0.115, 0.125, 1.34, 14]} />
                    <meshBasicMaterial
                      color="#ff1a1a"
                      toneMapped={false}
                      transparent
                      opacity={0.22}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                  <mesh position={[0, 1.44, 0]}>
                    <coneGeometry args={[0.048, 0.14, 12]} />
                    <meshBasicMaterial
                      color="#ff7a7a"
                      toneMapped={false}
                      transparent
                      opacity={0.85}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                    />
                  </mesh>
                  <pointLight position={[0, 0.85, 0]} color="#ff3c30" intensity={18} distance={10} decay={2} />
                </group>
              )}
            </group>
          ))}
        </group>
      </group>
    )
  }

  return (
    <group>
      <group ref={body}>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[0.36, 0.62, 0.25]} />
          <meshStandardMaterial color={colors.coat} roughness={0.78} />
        </mesh>
        <mesh position={[0, 1.06, 0.13]}>
          <boxGeometry args={[0.04, 0.52, 0.02]} />
          <meshStandardMaterial color="#1a2228" roughness={0.7} />
        </mesh>
        <mesh position={[0, 1.47, 0]}>
          <sphereGeometry args={[0.155, 14, 12]} />
          <meshStandardMaterial color={colors.skin} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.57, -0.035]} scale={[1, 0.8, 1]}>
          <sphereGeometry args={[0.155, 12, 10]} />
          <meshStandardMaterial color={colors.hair} roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.43, 0.13]}>
          <boxGeometry args={[0.06, 0.05, 0.05]} />
          <meshStandardMaterial color={colors.skin} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <boxGeometry args={[0.37, 0.08, 0.26]} />
          <meshStandardMaterial color="#222b31" roughness={0.7} />
        </mesh>

        {[
          { x: -0.1, ref: leftLeg },
          { x: 0.1, ref: rightLeg },
        ].map((leg) => (
          <group key={leg.x} ref={leg.ref} position={[leg.x, 0.74, 0]}>
            <mesh position={[0, -0.2, 0]}>
              <boxGeometry args={[0.14, 0.42, 0.15]} />
              <meshStandardMaterial color={colors.trousers} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.46, 0.02]}>
              <boxGeometry args={[0.15, 0.14, 0.25]} />
              <meshStandardMaterial color="#12181d" roughness={0.6} />
            </mesh>
          </group>
        ))}

        {[
          { x: -0.235, ref: leftArm, tilt: 0.06 },
          { x: 0.235, ref: rightArm, tilt: -0.06 },
        ].map((arm) => (
          <group key={arm.x} ref={arm.ref} position={[arm.x, 1.28, 0]} rotation={[0, 0, arm.tilt]}>
            <mesh position={[0, -0.22, 0]}>
              <boxGeometry args={[0.1, 0.46, 0.13]} />
              <meshStandardMaterial color={colors.coat} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.48, 0]}>
              <sphereGeometry args={[0.062, 8, 8]} />
              <meshStandardMaterial color={colors.skin} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

function Walker({
  route,
  start,
  speed,
  colors,
  vader = false,
}: {
  route: WalkRoute
  start: number
  speed: number
  colors: PersonColors
  vader?: boolean
}) {
  const group = useRef<THREE.Group>(null)
  const progress = useRef(start % route.total)
  const initial = useMemo(() => walkAt(route, start % route.total), [route, start])

  useFrame((_, delta) => {
    if (!group.current) return
    progress.current = (progress.current + speed * delta) % route.total
    const point = walkAt(route, progress.current)
    group.current.position.set(point.x, 0, point.z)
    const target = Math.atan2(point.tx, point.tz)
    const current = group.current.rotation.y
    const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current))
    group.current.rotation.y = current + difference * Math.min(1, delta * 5)
  })

  return (
    <group ref={group} position={[initial.x, vader ? 0.14 : 0, initial.z]} rotation={[0, Math.atan2(initial.tx, initial.tz), 0]} scale={vader ? 1.08 : 1}>
      <PersonModel colors={colors} vader={vader} phase={start * 0.13} />
    </group>
  )
}

interface CrowdPerson {
  route: WalkRoute
  start: number
  speed: number
  colors: PersonColors
}

const Y_AXIS = new THREE.Vector3(0, 1, 0)

function InstancedCrowd({ people }: { people: CrowdPerson[] }) {
  const torsoRef = useRef<THREE.InstancedMesh>(null)
  const headRef = useRef<THREE.InstancedMesh>(null)
  const hairRef = useRef<THREE.InstancedMesh>(null)
  const legRef = useRef<THREE.InstancedMesh>(null)
  const shoeRef = useRef<THREE.InstancedMesh>(null)
  const armRef = useRef<THREE.InstancedMesh>(null)
  const progress = useRef(people.map((person) => person.start % person.route.total))
  const count = people.length

  const setMatrices = useMemo(() => {
    const base = new THREE.Matrix4()
    const rotation = new THREE.Matrix4()
    const local = new THREE.Matrix4()
    const transform = new THREE.Matrix4()
    const scaleMatrix = new THREE.Matrix4()
    const scratch = new THREE.Matrix4()
    const legSwing = new THREE.Matrix4()
    const legSwingOpposite = new THREE.Matrix4()
    const hipLeft = new THREE.Matrix4()
    const hipRight = new THREE.Matrix4()
    const armSwingLeft = new THREE.Matrix4()
    const armSwingRight = new THREE.Matrix4()
    const shoulderLeft = new THREE.Matrix4()
    const shoulderRight = new THREE.Matrix4()

    return (elapsed: number) => {
      if (!torsoRef.current || !headRef.current || !hairRef.current || !legRef.current || !shoeRef.current || !armRef.current) return
      const half = count
      for (let i = 0; i < count; i += 1) {
        const person = people[i]
        const point = walkAt(person.route, progress.current[i])
        const yaw = Math.atan2(point.tx, point.tz)
        const bob = Math.abs(Math.sin(elapsed * 2.6 + person.start * 0.13)) * 0.025
        const swing = Math.sin(elapsed * 2.6 + person.start * 0.13) * 0.34

        base.makeTranslation(point.x, bob, point.z)
        rotation.makeRotationY(yaw)
        base.multiply(rotation)

        torsoRef.current.setMatrixAt(i, scratch.copy(base).multiply(local.makeTranslation(0, 1.05, 0)))
        headRef.current.setMatrixAt(i, scratch.copy(base).multiply(local.makeTranslation(0, 1.47, 0)))
        hairRef.current.setMatrixAt(
          i,
          scratch
            .copy(base)
            .multiply(local.makeTranslation(0, 1.57, -0.035))
            .multiply(scaleMatrix.makeScale(1, 0.8, 1)),
        )

        legSwing.makeRotationX(swing)
        legSwingOpposite.makeRotationX(-swing)
        hipLeft.copy(base).multiply(local.makeTranslation(-0.1, 0.74, 0)).multiply(legSwing)
        hipRight.copy(base).multiply(local.makeTranslation(0.1, 0.74, 0)).multiply(legSwingOpposite)
        legRef.current.setMatrixAt(i, transform.copy(hipLeft).multiply(local.makeTranslation(0, -0.3, 0)))
        legRef.current.setMatrixAt(i + half, transform.copy(hipRight).multiply(local.makeTranslation(0, -0.3, 0)))
        shoeRef.current.setMatrixAt(i, transform.copy(hipLeft).multiply(local.makeTranslation(0, -0.67, 0.02)))
        shoeRef.current.setMatrixAt(i + half, transform.copy(hipRight).multiply(local.makeTranslation(0, -0.67, 0.02)))

        armSwingLeft.makeRotationX(-swing * 0.7)
        armSwingRight.makeRotationX(swing * 0.7)
        shoulderLeft.copy(base).multiply(local.makeTranslation(-0.235, 1.28, 0)).multiply(armSwingLeft)
        shoulderRight.copy(base).multiply(local.makeTranslation(0.235, 1.28, 0)).multiply(armSwingRight)
        armRef.current.setMatrixAt(i, transform.copy(shoulderLeft).multiply(local.makeTranslation(0, -0.22, 0)))
        armRef.current.setMatrixAt(i + half, transform.copy(shoulderRight).multiply(local.makeTranslation(0, -0.22, 0)))
      }
      torsoRef.current.instanceMatrix.needsUpdate = true
      headRef.current.instanceMatrix.needsUpdate = true
      hairRef.current.instanceMatrix.needsUpdate = true
      legRef.current.instanceMatrix.needsUpdate = true
      shoeRef.current.instanceMatrix.needsUpdate = true
      armRef.current.instanceMatrix.needsUpdate = true
    }
  }, [people, count])

  useLayoutEffect(() => {
    if (!torsoRef.current || !headRef.current || !hairRef.current || !legRef.current || !shoeRef.current || !armRef.current) return
    people.forEach((person, index) => {
      torsoRef.current!.setColorAt(index, new THREE.Color(person.colors.coat))
      headRef.current!.setColorAt(index, new THREE.Color(person.colors.skin))
      hairRef.current!.setColorAt(index, new THREE.Color(person.colors.hair))
      legRef.current!.setColorAt(index, new THREE.Color(person.colors.trousers))
      legRef.current!.setColorAt(index + people.length, new THREE.Color(person.colors.trousers))
      shoeRef.current!.setColorAt(index, new THREE.Color('#12181d'))
      shoeRef.current!.setColorAt(index + people.length, new THREE.Color('#12181d'))
      armRef.current!.setColorAt(index, new THREE.Color(person.colors.coat))
      armRef.current!.setColorAt(index + people.length, new THREE.Color(person.colors.coat))
    })
    torsoRef.current.instanceColor!.needsUpdate = true
    headRef.current.instanceColor!.needsUpdate = true
    hairRef.current.instanceColor!.needsUpdate = true
    legRef.current.instanceColor!.needsUpdate = true
    shoeRef.current.instanceColor!.needsUpdate = true
    armRef.current.instanceColor!.needsUpdate = true
    setMatrices(0)
  }, [people, setMatrices])

  useFrame(({ clock }, delta) => {
    const step = Math.min(delta, 0.1)
    for (let i = 0; i < count; i += 1) {
      progress.current[i] = (progress.current[i] + people[i].speed * step) % people[i].route.total
    }
    setMatrices(clock.elapsedTime)
  })

  return (
    <group>
      <instancedMesh ref={torsoRef} args={[undefined, undefined, count]} castShadow>
        <boxGeometry args={[0.36, 0.62, 0.25]} />
        <meshStandardMaterial color="#ffffff" roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={headRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.155, 12, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={hairRef} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.155, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.88} />
      </instancedMesh>
      <instancedMesh ref={legRef} args={[undefined, undefined, count * 2]} castShadow>
        <boxGeometry args={[0.14, 0.6, 0.15]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} />
      </instancedMesh>
      <instancedMesh ref={shoeRef} args={[undefined, undefined, count * 2]}>
        <boxGeometry args={[0.15, 0.14, 0.25]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={armRef} args={[undefined, undefined, count * 2]} castShadow>
        <boxGeometry args={[0.1, 0.46, 0.13]} />
        <meshStandardMaterial color="#ffffff" roughness={0.82} />
      </instancedMesh>
    </group>
  )
}


const PEOPLE: { route: WalkRoute; start: number; speed: number; colors: PersonColors; vader?: boolean }[] = [
  {
    route: SOUTH_WALK,
    start: 200,
    speed: 1.45,
    colors: { coat: '#c2b08a', trousers: '#28343b', skin: '#b58d73', hair: '#29221d' },
    vader: true,
  },
  {
    route: SOUTH_WALK,
    start: 20,
    speed: 1.25,
    colors: { coat: '#7e969d', trousers: '#263137', skin: '#c6a184', hair: '#1d2428' },
  },
  {
    route: SOUTH_WALK,
    start: 340,
    speed: 1.5,
    colors: { coat: '#9c7f69', trousers: '#1c252a', skin: '#a77d63', hair: '#29221d' },
  },
  {
    route: SOUTH_WALK,
    start: 600,
    speed: 1.35,
    colors: { coat: '#5e747c', trousers: '#20292e', skin: '#c49b7d', hair: '#211b17' },
  },
  {
    route: NORTH_WALK,
    start: 120,
    speed: 1.4,
    colors: { coat: '#8d9b9f', trousers: '#1f2a30', skin: '#b98c6f', hair: '#1f1b18' },
  },
  {
    route: NORTH_WALK,
    start: 430,
    speed: 1.2,
    colors: { coat: '#a8987a', trousers: '#2b3338', skin: '#c49d82', hair: '#1f2428' },
  },
  {
    route: NORTH_WALK,
    start: 680,
    speed: 1.55,
    colors: { coat: '#697d84', trousers: '#1e292e', skin: '#9f765e', hair: '#29211c' },
  },
  {
    route: WEST_WALK,
    start: 60,
    speed: 1.3,
    colors: { coat: '#b5a27e', trousers: '#28343b', skin: '#c5a087', hair: '#1c2428' },
  },
  {
    route: WEST_WALK,
    start: 210,
    speed: 1.45,
    colors: { coat: '#7d9299', trousers: '#1e282d', skin: '#b2876d', hair: '#1f1a16' },
  },
  {
    route: WEST_WALK,
    start: 340,
    speed: 1.2,
    colors: { coat: '#9b836b', trousers: '#2b3338', skin: '#c49d82', hair: '#211c18' },
  },
  {
    route: EAST_WALK,
    start: 80,
    speed: 1.5,
    colors: { coat: '#a7b1b4', trousers: '#202b31', skin: '#bd947b', hair: '#1d2428' },
  },
  {
    route: EAST_WALK,
    start: 250,
    speed: 1.3,
    colors: { coat: '#89735f', trousers: '#1b252a', skin: '#a87e64', hair: '#26201b' },
  },
  {
    route: EAST_WALK,
    start: 430,
    speed: 1.4,
    colors: { coat: '#637b84', trousers: '#1e282e', skin: '#c6a084', hair: '#1f272b' },
  },
  {
    route: SOUTH_WALK,
    start: 780,
    speed: 1.25,
    colors: { coat: '#b09678', trousers: '#2a3337', skin: '#b38a70', hair: '#231e19' },
  },
  {
    route: NORTH_WALK,
    start: 300,
    speed: 1.35,
    colors: { coat: '#83969b', trousers: '#273238', skin: '#c7a084', hair: '#1c2023' },
  },
  {
    route: C_HOMES_WALK,
    start: 20,
    speed: 1.3,
    colors: { coat: '#b39a76', trousers: '#28333a', skin: '#bc9277', hair: '#211c18' },
  },
  {
    route: C_HOMES_WALK,
    start: 95,
    speed: 1.45,
    colors: { coat: '#8b9c8e', trousers: '#232d32', skin: '#c7a084', hair: '#1f2428' },
  },
  {
    route: C_WORKS_WALK,
    start: 55,
    speed: 1.25,
    colors: { coat: '#7a8b6f', trousers: '#2b3336', skin: '#b2876d', hair: '#29221d' },
  },
  {
    route: B_TOWERS_WALK,
    start: 40,
    speed: 1.35,
    colors: { coat: '#7c7f96', trousers: '#202832', skin: '#bd947b', hair: '#1d2428' },
  },
  {
    route: B_SOUTH_WALK,
    start: 90,
    speed: 1.4,
    colors: { coat: '#64687e', trousers: '#1e2830', skin: '#c49b7d', hair: '#211b17' },
  },
  {
    route: A_NORTH_WALK,
    start: 30,
    speed: 1.4,
    colors: { coat: '#9dacb0', trousers: '#26343b', skin: '#b58d73', hair: '#29221d' },
  },
  {
    route: A_SOUTH_WALK,
    start: 120,
    speed: 1.3,
    colors: { coat: '#ad9c7c', trousers: '#222d33', skin: '#c6a184', hair: '#1d2428' },
  },
  {
    route: C_LAKE_WALK,
    start: 12,
    speed: 1.2,
    colors: { coat: '#9a8864', trousers: '#2a3439', skin: '#b58d73', hair: '#2a231d' },
  },
  {
    route: C_LAKE_WALK,
    start: 46,
    speed: 1.35,
    colors: { coat: '#7f9187', trousers: '#1f2a2e', skin: '#c49d82', hair: '#1e2427' },
  },
  {
    route: A_POND_WALK,
    start: 18,
    speed: 1.3,
    colors: { coat: '#a5b4b8', trousers: '#27343b', skin: '#c5a087', hair: '#211c18' },
  },
  {
    route: A_POND_WALK,
    start: 54,
    speed: 1.25,
    colors: { coat: '#b39c7b', trousers: '#222c32', skin: '#a87e64', hair: '#26201b' },
  },
  {
    route: B_POND_WALK,
    start: 10,
    speed: 1.35,
    colors: { coat: '#7a8095', trousers: '#202832', skin: '#bd947b', hair: '#1d2428' },
  },
  {
    route: B_POND_WALK,
    start: 44,
    speed: 1.3,
    colors: { coat: '#8d9aa1', trousers: '#263137', skin: '#c49b7d', hair: '#1f2428' },
  },
  {
    route: SOUTH_WALK,
    start: 900,
    speed: 1.4,
    colors: { coat: '#b7a583', trousers: '#28343b', skin: '#b58d73', hair: '#29221d' },
  },
  {
    route: NORTH_WALK,
    start: 980,
    speed: 1.3,
    colors: { coat: '#83969b', trousers: '#273238', skin: '#c7a084', hair: '#1c2023' },
  },
  {
    route: WEST_WALK,
    start: 470,
    speed: 1.35,
    colors: { coat: '#9c856b', trousers: '#263137', skin: '#c6a184', hair: '#1f1a16' },
  },
  {
    route: SCHOOL_WALK,
    start: 20,
    speed: 1.25,
    colors: { coat: '#8d9fa5', trousers: '#243037', skin: '#c49b7d', hair: '#1d2428' },
  },
  {
    route: SCHOOL_WALK,
    start: 72,
    speed: 1.35,
    colors: { coat: '#b09a78', trousers: '#263238', skin: '#b58d73', hair: '#29221d' },
  },
  {
    route: CLINIC_WALK,
    start: 16,
    speed: 1.3,
    colors: { coat: '#7b959c', trousers: '#202b31', skin: '#c6a184', hair: '#1f2428' },
  },
  {
    route: MARKET_WALK,
    start: 28,
    speed: 1.2,
    colors: { coat: '#a98d69', trousers: '#2a3439', skin: '#b2876d', hair: '#26201b' },
  },
  {
    route: FOREST_WALK,
    start: 30,
    speed: 1.15,
    colors: { coat: '#849a8d', trousers: '#243037', skin: '#c5a087', hair: '#1c2428' },
  },
  {
    route: FOREST_WALK,
    start: 78,
    speed: 1.25,
    colors: { coat: '#9b836b', trousers: '#202b31', skin: '#a87e64', hair: '#211c18' },
  },
  {
    route: PLAZA_WALK,
    start: 12,
    speed: 1.3,
    colors: { coat: '#8ea2a8', trousers: '#243037', skin: '#c7a084', hair: '#1d2529' },
  },
  {
    route: PLAZA_WALK,
    start: 58,
    speed: 1.2,
    colors: { coat: '#b39c7a', trousers: '#263238', skin: '#b58d73', hair: '#29221d' },
  },
  {
    route: HUB_WALK,
    start: 22,
    speed: 1.28,
    colors: { coat: '#7f979d', trousers: '#202b31', skin: '#c49b7d', hair: '#1f2428' },
  },
  {
    route: HUB_WALK,
    start: 74,
    speed: 1.18,
    colors: { coat: '#a88f6e', trousers: '#2a3439', skin: '#b2876d', hair: '#26201b' },
  },
]

const EXTRA_COATS = [
  '#b85d4b',
  '#3e6385',
  '#567862',
  '#c49a58',
  '#7c597a',
  '#9e7356',
  '#4f6f78',
  '#c7b599',
  '#8c4a4a',
  '#445b72',
  '#6a7f63',
  '#b28b67',
]
const EXTRA_TROUSERS = ['#1f272e', '#263038', '#2c343a', '#1b2228', '#30363c']
const EXTRA_SKINS = ['#d8b094', '#c5997d', '#a87d62', '#8c624a', '#e0be9f']
const EXTRA_HAIRS = ['#1a1715', '#2c221b', '#4d3a28', '#1d2226', '#69533b']

const EXTRA_CROWD: CrowdPerson[] = (() => {
  const routes = [
    { route: SOUTH_WALK, count: 22 },
    { route: NORTH_WALK, count: 22 },
    { route: PLAZA_WALK, count: 14 },
    { route: HUB_WALK, count: 10 },
    { route: FOREST_WALK, count: 10 },
    { route: SCHOOL_WALK, count: 6 },
    { route: CLINIC_WALK, count: 6 },
    { route: MARKET_WALK, count: 8 },
    { route: WEST_WALK, count: 8 },
    { route: A_POND_WALK, count: 6 },
    { route: B_POND_WALK, count: 6 },
    { route: C_LAKE_WALK, count: 6 },
  ]
  const out: CrowdPerson[] = []
  let idx = 0
  for (const { route, count } of routes) {
    for (let i = 0; i < count; i += 1) {
      out.push({
        route,
        start: (route.total / count) * i + ((idx * 17) % 13),
        speed: 1.05 + ((idx * 19) % 10) * 0.055,
        colors: {
          coat: EXTRA_COATS[idx % EXTRA_COATS.length],
          trousers: EXTRA_TROUSERS[idx % EXTRA_TROUSERS.length],
          skin: EXTRA_SKINS[idx % EXTRA_SKINS.length],
          hair: EXTRA_HAIRS[idx % EXTRA_HAIRS.length],
        },
      })
      idx += 1
    }
  }
  return out
})()

const CROWD: CrowdPerson[] = [
  ...PEOPLE.filter((person) => !person.vader).map(({ route, start, speed, colors }) => ({
    route,
    start,
    speed,
    colors,
  })),
  ...EXTRA_CROWD,
]

export function Pedestrians() {
  const vader = PEOPLE.find((person) => person.vader)
  return (
    <group>
      <InstancedCrowd people={CROWD} />
      {vader && (
        <Walker
          route={vader.route}
          start={vader.start}
          speed={vader.speed}
          colors={vader.colors}
          vader
        />
      )}
    </group>
  )
}
