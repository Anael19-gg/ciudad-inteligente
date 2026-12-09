import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

interface PathSegment {
  ax: number
  az: number
  bx: number
  bz: number
  len: number
}

interface PolyPath {
  segments: PathSegment[]
  total: number
}

function makePath(points: [number, number][]): PolyPath {
  const segments: PathSegment[] = []
  let total = 0
  for (let i = 0; i < points.length - 1; i += 1) {
    const [ax, az] = points[i]
    const [bx, bz] = points[i + 1]
    const len = Math.hypot(bx - ax, bz - az)
    if (len > 0.001) {
      segments.push({ ax, az, bx, bz, len })
      total += len
    }
  }
  return { segments, total }
}

function samplePath(path: PolyPath, dist: number) {
  const clamped = Math.max(0, Math.min(path.total, dist))
  let rem = clamped
  for (const seg of path.segments) {
    if (rem <= seg.len || seg === path.segments[path.segments.length - 1]) {
      const t = Math.min(1, rem / seg.len)
      return {
        x: seg.ax + (seg.bx - seg.ax) * t,
        z: seg.az + (seg.bz - seg.az) * t,
        yaw: Math.atan2(-(seg.bz - seg.az), seg.bx - seg.ax),
      }
    }
    rem -= seg.len
  }
  const first = path.segments[0]
  return { x: first.ax, z: first.az, yaw: 0 }
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lerpAngle(a: number, b: number, t: number) {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a))
  return a + diff * t
}

/* ============================================================================
 * Detailed Police Interceptor Patrol Car (with strobing red/blue LED bar)
 * ========================================================================== */
function PatrolCar({
  carRef,
  sirensOnRef,
  phaseOffset = 0,
}: {
  carRef: React.RefObject<THREE.Group | null>
  sirensOnRef: React.MutableRefObject<boolean>
  phaseOffset?: number
}) {
  const redBarRef = useRef<THREE.MeshBasicMaterial>(null)
  const blueBarRef = useRef<THREE.MeshBasicMaterial>(null)
  const sirenLightRef = useRef<THREE.PointLight>(null)

  useFrame(({ clock }) => {
    const active = sirensOnRef.current
    const flash = Math.sin(clock.elapsedTime * 16 + phaseOffset) > 0
    if (redBarRef.current) {
      redBarRef.current.color.set(active ? (flash ? '#ff2a38' : '#3d0c12') : '#2a1216')
    }
    if (blueBarRef.current) {
      blueBarRef.current.color.set(active ? (flash ? '#12264d' : '#2a9dff') : '#122036')
    }
    if (sirenLightRef.current) {
      sirenLightRef.current.intensity = active ? 22 : 0
      sirenLightRef.current.color.set(flash ? '#ff3342' : '#2e9dff')
    }
  })

  return (
    <group ref={carRef} position={[16, 0, 49.2]}>
      {/* Main lower black tactical interceptor chassis */}
      <RoundedBox args={[4.4, 0.72, 1.88]} radius={0.14} smoothness={2} position={[0, 0.56, 0]} castShadow>
        <meshPhysicalMaterial color="#121820" roughness={0.22} metalness={0.62} clearcoat={0.85} />
      </RoundedBox>
      {/* White police doors & roof */}
      <mesh position={[0.02, 0.62, 0]}>
        <boxGeometry args={[2.1, 0.56, 1.91]} />
        <meshPhysicalMaterial color="#edf2f6" roughness={0.24} metalness={0.35} clearcoat={0.8} />
      </mesh>
      <RoundedBox args={[2.25, 0.58, 1.62]} radius={0.12} smoothness={2} position={[-0.18, 1.14, 0]} castShadow>
        <meshPhysicalMaterial color="#edf2f6" roughness={0.22} metalness={0.35} clearcoat={0.8} />
      </RoundedBox>
      {/* Dark tinted windshield & side windows */}
      <mesh position={[-0.16, 1.12, 0]}>
        <boxGeometry args={[2.1, 0.44, 1.65]} />
        <meshPhysicalMaterial color="#0d1a24" roughness={0.08} metalness={0.45} clearcoat={1} />
      </mesh>
      {/* Police blue side stripe */}
      <mesh position={[0.02, 0.54, 0]}>
        <boxGeometry args={[4.2, 0.09, 1.93]} />
        <meshStandardMaterial color="#1e5fc4" roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Front steel push-bumper ram */}
      <mesh position={[2.26, 0.52, 0]}>
        <boxGeometry args={[0.14, 0.34, 1.32]} />
        <meshStandardMaterial color="#1f272e" roughness={0.45} metalness={0.78} />
      </mesh>
      {/* Roof red/blue LED lightbar */}
      <group position={[-0.1, 1.48, 0]}>
        <mesh>
          <boxGeometry args={[0.28, 0.11, 1.18]} />
          <meshStandardMaterial color="#1c2228" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.02, -0.32]}>
          <boxGeometry args={[0.24, 0.11, 0.48]} />
          <meshBasicMaterial ref={redBarRef} color="#ff2a38" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.02, 0.32]}>
          <boxGeometry args={[0.24, 0.11, 0.48]} />
          <meshBasicMaterial ref={blueBarRef} color="#2a9dff" toneMapped={false} />
        </mesh>
        <pointLight ref={sirenLightRef} position={[0, 0.45, 0]} color="#ff3342" intensity={0} distance={22} decay={2} />
      </group>
      {/* Headlights & taillights */}
      {[-0.64, 0.64].map((z) => (
        <group key={`hl-${z}`}>
          <mesh position={[2.21, 0.58, z]}>
            <boxGeometry args={[0.06, 0.16, 0.34]} />
            <meshBasicMaterial color="#eef8ff" toneMapped={false} />
          </mesh>
          <mesh position={[-2.21, 0.6, z]}>
            <boxGeometry args={[0.06, 0.14, 0.36]} />
            <meshBasicMaterial color="#ff4a44" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* 4 Wheels with alloy rims */}
      {[-1.36, 1.36].map((x) =>
        [-0.92, 0.92].map((z) => (
          <group key={`w-${x}-${z}`} position={[x, 0.32, z]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.32, 0.32, 0.24, 14]} />
              <meshStandardMaterial color="#111519" roughness={0.82} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.17, 0.17, 0.25, 10]} />
              <meshStandardMaterial color="#9aa6b0" roughness={0.28} metalness={0.85} />
            </mesh>
          </group>
        )),
      )}
    </group>
  )
}

/* ============================================================================
 * Sleek Getaway Sports Car (Crimson metallic coupe with black racing stripe & spoiler)
 * ========================================================================== */
function GetawayCar({ carRef }: { carRef: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={carRef} position={[43, 0, 49.2]}>
      <RoundedBox args={[4.3, 0.64, 1.86]} radius={0.14} smoothness={2} position={[0, 0.5, 0]} castShadow>
        <meshPhysicalMaterial color="#a82026" roughness={0.18} metalness={0.72} clearcoat={1} clearcoatRoughness={0.08} />
      </RoundedBox>
      {/* Black center racing stripe */}
      <mesh position={[0.1, 0.83, 0]}>
        <boxGeometry args={[3.9, 0.02, 0.36]} />
        <meshStandardMaterial color="#14181e" roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Low aerodynamic sports cabin */}
      <RoundedBox args={[2.0, 0.5, 1.54]} radius={0.14} smoothness={2} position={[-0.22, 1.02, 0]} castShadow>
        <meshPhysicalMaterial color="#101820" roughness={0.08} metalness={0.5} clearcoat={1} />
      </RoundedBox>
      {/* Rear racing spoiler */}
      <mesh position={[-1.96, 0.94, 0]}>
        <boxGeometry args={[0.26, 0.05, 1.72]} />
        <meshStandardMaterial color="#181e24" roughness={0.3} metalness={0.75} />
      </mesh>
      {[-0.62, 0.62].map((z) => (
        <mesh key={`sp-${z}`} position={[-1.96, 0.84, z]}>
          <boxGeometry args={[0.14, 0.18, 0.06]} />
          <meshStandardMaterial color="#181e24" roughness={0.35} metalness={0.7} />
        </mesh>
      ))}
      {/* Headlights & taillights */}
      {[-0.64, 0.64].map((z) => (
        <group key={`ghl-${z}`}>
          <mesh position={[2.16, 0.54, z]}>
            <boxGeometry args={[0.06, 0.12, 0.36]} />
            <meshBasicMaterial color="#fff4d6" toneMapped={false} />
          </mesh>
          <mesh position={[-2.16, 0.56, z]}>
            <boxGeometry args={[0.06, 0.12, 0.4]} />
            <meshBasicMaterial color="#ff3232" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {[-1.34, 1.34].map((x) =>
        [-0.92, 0.92].map((z) => (
          <group key={`gw-${x}-${z}`} position={[x, 0.3, z]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.3, 0.3, 0.24, 14]} />
              <meshStandardMaterial color="#101317" roughness={0.82} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.18, 0.18, 0.25, 10]} />
              <meshStandardMaterial color="#d4dce0" roughness={0.22} metalness={0.9} />
            </mesh>
          </group>
        )),
      )}
    </group>
  )
}

/* ============================================================================
 * Animated Human Character (Thief or Police Officer) with Surrender & Handcuffs
 * ========================================================================== */
function ActionCharacter({
  charRef,
  role,
  poseRef,
}: {
  charRef: React.RefObject<THREE.Group | null>
  role: 'thief' | 'officer'
  poseRef: React.MutableRefObject<'idle' | 'run' | 'walk' | 'surrender' | 'cuffed'>
}) {
  const leftLeg = useRef<THREE.Group>(null)
  const rightLeg = useRef<THREE.Group>(null)
  const leftArm = useRef<THREE.Group>(null)
  const rightArm = useRef<THREE.Group>(null)
  const cuffsRef = useRef<THREE.Group>(null)
  const bagRef = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const pose = poseRef.current
    const t = clock.elapsedTime
    const speed = pose === 'run' ? 11 : pose === 'walk' ? 6 : 0
    const amp = pose === 'run' ? 0.65 : pose === 'walk' ? 0.36 : 0
    const swing = speed > 0 ? Math.sin(t * speed) * amp : 0

    if (leftLeg.current) leftLeg.current.rotation.x = swing
    if (rightLeg.current) rightLeg.current.rotation.x = -swing

    if (leftArm.current && rightArm.current) {
      if (pose === 'surrender') {
        // Arms raised high in surrender!
        leftArm.current.rotation.x = -2.7
        rightArm.current.rotation.x = -2.7
        leftArm.current.rotation.z = 0.28
        rightArm.current.rotation.z = -0.28
      } else if (pose === 'cuffed') {
        // Arms pinned behind back in handcuffs!
        leftArm.current.rotation.x = 0.55
        rightArm.current.rotation.x = 0.55
        leftArm.current.rotation.z = -0.26
        rightArm.current.rotation.z = 0.26
      } else {
        leftArm.current.rotation.x = -swing * 0.8
        rightArm.current.rotation.x = swing * 0.8
        leftArm.current.rotation.z = 0.08
        rightArm.current.rotation.z = -0.08
      }
    }

    if (cuffsRef.current) {
      cuffsRef.current.visible = pose === 'cuffed'
    }
    if (bagRef.current) {
      bagRef.current.visible = role === 'thief' && pose === 'run'
    }
  })

  const isOfficer = role === 'officer'

  return (
    <group ref={charRef}>
      {/* Torso */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[0.4, 0.62, 0.25]} />
        <meshStandardMaterial color={isOfficer ? '#1b3254' : '#181a1f'} roughness={0.72} />
      </mesh>
      {isOfficer && (
        <>
          {/* Reflective high-vis police chest vest & badge */}
          <mesh position={[0, 1.08, 0.005]}>
            <boxGeometry args={[0.42, 0.42, 0.27]} />
            <meshStandardMaterial color="#1f4172" roughness={0.6} metalness={0.2} />
          </mesh>
          <mesh position={[0.11, 1.18, 0.145]}>
            <cylinderGeometry args={[0.032, 0.032, 0.015, 8]} />
            <meshStandardMaterial color="#e6c45c" roughness={0.22} metalness={0.92} />
          </mesh>
        </>
      )}

      {/* Head & Cap / Ski-mask */}
      <mesh position={[0, 1.52, 0]} castShadow>
        <sphereGeometry args={[0.145, 12, 12]} />
        <meshStandardMaterial color={isOfficer ? '#d2a88c' : '#15171c'} roughness={0.78} />
      </mesh>
      {isOfficer ? (
        <group position={[0, 1.62, 0]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.15, 0.09, 12]} />
            <meshStandardMaterial color="#142847" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.03, 0.1]}>
            <boxGeometry args={[0.18, 0.025, 0.12]} />
            <meshStandardMaterial color="#0d131b" roughness={0.35} />
          </mesh>
        </group>
      ) : (
        /* Thief beanie / ski-mask eye opening */
        <mesh position={[0, 1.54, 0.125]}>
          <boxGeometry args={[0.12, 0.04, 0.04]} />
          <meshStandardMaterial color="#c89e82" roughness={0.8} />
        </mesh>
      )}

      {/* Arms */}
      {[
        { x: -0.26, ref: leftArm },
        { x: 0.26, ref: rightArm },
      ].map((arm) => (
        <group key={`a-${arm.x}`} ref={arm.ref} position={[arm.x, 1.3, 0]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <boxGeometry args={[0.11, 0.52, 0.12]} />
            <meshStandardMaterial color={isOfficer ? '#1a3052' : '#181a1f'} roughness={0.75} />
          </mesh>
          {arm.x > 0 && (
            /* Bulging loot bag carried by thief during heist */
            <group ref={bagRef} position={[0.04, -0.52, 0.12]} visible={false}>
              <mesh castShadow>
                <sphereGeometry args={[0.22, 10, 10]} />
                <meshStandardMaterial color="#b59d6e" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.02, 0.2]}>
                <boxGeometry args={[0.08, 0.1, 0.02]} />
                <meshBasicMaterial color="#ffd84a" toneMapped={false} />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* Metallic silver handcuffs behind back when arrested */}
      <group ref={cuffsRef} position={[0, 0.86, -0.22]} visible={false}>
        <mesh position={[-0.08, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.045, 0.012, 6, 12]} />
          <meshStandardMaterial color="#d4dfe6" roughness={0.18} metalness={0.95} />
        </mesh>
        <mesh position={[0.08, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.045, 0.012, 6, 12]} />
          <meshStandardMaterial color="#d4dfe6" roughness={0.18} metalness={0.95} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.1, 0.016, 0.016]} />
          <meshStandardMaterial color="#d4dfe6" roughness={0.18} metalness={0.95} />
        </mesh>
      </group>

      {/* Legs */}
      {[
        { x: -0.1, ref: leftLeg },
        { x: 0.1, ref: rightLeg },
      ].map((leg) => (
        <group key={`l-${leg.x}`} ref={leg.ref} position={[leg.x, 0.72, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.14, 0.68, 0.15]} />
            <meshStandardMaterial color={isOfficer ? '#132238' : '#242930'} roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ============================================================================
 * Master Choreographed 48-second Heist -> Chase -> Arrest -> Comisaría Loop
 * ========================================================================== */
const CYCLE_SECONDS = 48

export function PoliceChaseScene() {
  const getawayRef = useRef<THREE.Group>(null)
  const patrol1Ref = useRef<THREE.Group>(null)
  const patrol2Ref = useRef<THREE.Group>(null)
  const thiefRef = useRef<THREE.Group>(null)
  const officer1Ref = useRef<THREE.Group>(null)
  const officer2Ref = useRef<THREE.Group>(null)
  const droppedBagRef = useRef<THREE.Group>(null)

  const sirensOnRef = useRef(true)
  const thiefPoseRef = useRef<'idle' | 'run' | 'walk' | 'surrender' | 'cuffed'>('run')
  const officer1PoseRef = useRef<'idle' | 'run' | 'walk' | 'surrender' | 'cuffed'>('idle')
  const officer2PoseRef = useRef<'idle' | 'run' | 'walk' | 'surrender' | 'cuffed'>('idle')

  // Road-following chase path: Bank (z=49.2) -> x=62 -> Main Ave West (z=2.8) -> x=-28 -> Main Ave East (z=-2.8) -> Arrest (x=68)
  const chasePath = useMemo(
    () =>
      makePath([
        [43, 49.2],
        [62, 49.2],
        [62, 2.8],
        [-28, 2.8],
        [-28, -2.8],
        [68, -2.8],
      ]),
    [],
  )

  // Transport path from Arrest (68, -2.8) -> Main Ave East -> x=140 -> Comisaría SecurityHQ (154, -20.5)
  const comisariaPath = useMemo(
    () =>
      makePath([
        [68, -2.8],
        [140, -2.8],
        [140, -20.5],
        [154, -20.5],
      ]),
    [],
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime % CYCLE_SECONDS

    // PHASE 1: HEIST AT THE BANK (0s - 6s)
    if (t < 6) {
      sirensOnRef.current = t > 2.2
      if (getawayRef.current) {
        getawayRef.current.visible = true
        getawayRef.current.position.set(43, 0, 49.2)
        getawayRef.current.rotation.y = 0
      }

      // Patrol cars approach from the west on z=49.2
      const pApproach = smoothstep(1.5, 6.0, t)
      if (patrol1Ref.current) {
        patrol1Ref.current.position.set(8 + pApproach * 27, 0, 49.2)
        patrol1Ref.current.rotation.y = 0
      }
      if (patrol2Ref.current) {
        patrol2Ref.current.position.set(0 + pApproach * 27, 0, 49.2)
        patrol2Ref.current.rotation.y = 0
      }

      // Thief sprints out of the bank with loot bag and jumps into getaway car
      if (thiefRef.current) {
        if (t < 4.2) {
          const runP = smoothstep(0.4, 3.8, t)
          thiefRef.current.visible = true
          thiefRef.current.position.set(43, 0, 53.5 - runP * 3.1)
          thiefRef.current.rotation.y = Math.PI
          thiefPoseRef.current = 'run'
        } else {
          thiefRef.current.visible = false
        }
      }
      if (officer1Ref.current) officer1Ref.current.visible = false
      if (officer2Ref.current) officer2Ref.current.visible = false
      if (droppedBagRef.current) droppedBagRef.current.visible = false
      return
    }

    // PHASE 2: HIGH-SPEED POLICE CHASE ACROSS MAIN AVENUE (6s - 21s)
    if (t < 21) {
      sirensOnRef.current = true
      const p = smoothstep(6, 21, t)
      const gDist = p * chasePath.total
      const gPos = samplePath(chasePath, gDist)
      if (getawayRef.current) {
        getawayRef.current.visible = true
        getawayRef.current.position.set(gPos.x, 0, gPos.z)
        getawayRef.current.rotation.y = gPos.yaw
      }

      // Patrol 1 chases tightly ~7.5m behind; Patrol 2 ~15m behind
      const p1Pos = samplePath(chasePath, Math.max(0, gDist - 7.5))
      const p2Pos = samplePath(chasePath, Math.max(0, gDist - 15.0))
      if (patrol1Ref.current) {
        patrol1Ref.current.position.set(p1Pos.x, 0, p1Pos.z)
        patrol1Ref.current.rotation.y = p1Pos.yaw
      }
      if (patrol2Ref.current) {
        patrol2Ref.current.position.set(p2Pos.x, 0, p2Pos.z)
        patrol2Ref.current.rotation.y = p2Pos.yaw
      }

      if (thiefRef.current) thiefRef.current.visible = false
      if (officer1Ref.current) officer1Ref.current.visible = false
      if (officer2Ref.current) officer2Ref.current.visible = false
      if (droppedBagRef.current) droppedBagRef.current.visible = false
      return
    }

    // PHASE 3: ROADBLOCK INTERCEPTION, SURRENDER & HANDCUFFING ON MAIN AVENUE (21s - 33s)
    if (t < 33) {
      sirensOnRef.current = true
      if (getawayRef.current) {
        getawayRef.current.visible = true
        getawayRef.current.position.set(68, 0, -2.8)
        getawayRef.current.rotation.y = 0
      }

      // Patrol 1 pulls ahead at an angle to cut off the getaway car; Patrol 2 blocks behind
      const blockP = smoothstep(21, 22.8, t)
      if (patrol1Ref.current) {
        patrol1Ref.current.position.set(
          THREE.MathUtils.lerp(60.5, 74.2, blockP),
          0,
          THREE.MathUtils.lerp(-2.8, -1.9, blockP),
        )
        patrol1Ref.current.rotation.y = lerpAngle(0, -0.45, blockP)
      }
      if (patrol2Ref.current) {
        patrol2Ref.current.position.set(
          THREE.MathUtils.lerp(53.0, 61.5, blockP),
          0,
          THREE.MathUtils.lerp(-2.8, -3.1, blockP),
        )
        patrol2Ref.current.rotation.y = lerpAngle(0, 0.16, blockP)
      }

      // Dropped loot bag beside the getaway car
      if (droppedBagRef.current) {
        droppedBagRef.current.visible = t >= 22.8 && t < 29.5
        droppedBagRef.current.position.set(69.1, 0.22, -4.9)
      }

      // Thief steps out, surrenders (hands up), gets handcuffed, then escorted to Patrol Car 2
      if (thiefRef.current) {
        if (t < 22.8) {
          thiefRef.current.visible = false
        } else if (t < 26.2) {
          thiefRef.current.visible = true
          thiefRef.current.position.set(68.2, 0, -5.0)
          thiefRef.current.rotation.y = Math.PI * 0.45
          thiefPoseRef.current = 'surrender'
        } else if (t < 28.4) {
          // Handcuffed!
          thiefRef.current.visible = true
          thiefRef.current.position.set(68.2, 0, -5.0)
          thiefRef.current.rotation.y = -Math.PI * 0.5
          thiefPoseRef.current = 'cuffed'
        } else if (t < 32.0) {
          // Escorted by Officer 1 to Patrol Car 2
          const escP = smoothstep(28.4, 31.8, t)
          thiefRef.current.visible = true
          thiefRef.current.position.set(
            THREE.MathUtils.lerp(68.2, 62.2, escP),
            0,
            THREE.MathUtils.lerp(-5.0, -4.2, escP),
          )
          thiefRef.current.rotation.y = -Math.PI / 2
          thiefPoseRef.current = 'cuffed'
        } else {
          thiefRef.current.visible = false
        }
      }

      // Officer 1 steps out of Patrol 1, handcuffs thief, escorts him to Patrol 2
      if (officer1Ref.current) {
        if (t < 22.8) {
          officer1Ref.current.visible = false
        } else if (t < 25.8) {
          const walkP = smoothstep(22.8, 25.6, t)
          officer1Ref.current.visible = true
          officer1Ref.current.position.set(
            THREE.MathUtils.lerp(73.2, 69.0, walkP),
            0,
            THREE.MathUtils.lerp(-3.5, -5.0, walkP),
          )
          officer1Ref.current.rotation.y = -Math.PI / 2
          officer1PoseRef.current = walkP < 0.95 ? 'walk' : 'idle'
        } else if (t < 28.4) {
          // Applying handcuffs
          officer1Ref.current.visible = true
          officer1Ref.current.position.set(69.0, 0, -5.0)
          officer1Ref.current.rotation.y = -Math.PI / 2
          officer1PoseRef.current = 'idle'
        } else if (t < 32.2) {
          const escP = smoothstep(28.4, 31.8, t)
          officer1Ref.current.visible = true
          officer1Ref.current.position.set(
            THREE.MathUtils.lerp(69.0, 63.0, escP),
            0,
            THREE.MathUtils.lerp(-5.0, -4.2, escP),
          )
          officer1Ref.current.rotation.y = -Math.PI / 2
          officer1PoseRef.current = 'walk'
        } else {
          officer1Ref.current.visible = false
        }
      }

      // Officer 2 steps out of Patrol 2, covers the arrest & secures the evidence bag
      if (officer2Ref.current) {
        if (t < 23.0 || t >= 32.0) {
          officer2Ref.current.visible = false
        } else {
          const walkP = smoothstep(23.0, 25.5, t)
          officer2Ref.current.visible = true
          officer2Ref.current.position.set(
            THREE.MathUtils.lerp(62.5, 66.8, walkP),
            0,
            THREE.MathUtils.lerp(-4.5, -5.1, walkP),
          )
          officer2Ref.current.rotation.y = Math.PI / 2
          officer2PoseRef.current = walkP < 0.95 ? 'walk' : 'idle'
        }
      }
      return
    }

    // PHASE 4: TRANSPORT TO COMISARÍA (SecurityHQ) & BOOKING (33s - 43.5s)
    if (t < 43.5) {
      sirensOnRef.current = t < 40.5
      if (getawayRef.current) getawayRef.current.visible = false
      if (droppedBagRef.current) droppedBagRef.current.visible = false
      if (officer2Ref.current) officer2Ref.current.visible = false

      const driveP = smoothstep(33.0, 40.5, t)
      const p1Dist = driveP * comisariaPath.total
      const p2Dist = Math.max(0, p1Dist - 7.5)
      const p1Pos = samplePath(comisariaPath, p1Dist)
      const p2Pos = samplePath(comisariaPath, p2Dist)

      if (patrol1Ref.current) {
        patrol1Ref.current.position.set(p1Pos.x, 0, p1Pos.z)
        patrol1Ref.current.rotation.y = p1Pos.yaw
      }
      if (patrol2Ref.current) {
        patrol2Ref.current.position.set(p2Pos.x, 0, p2Pos.z)
        patrol2Ref.current.rotation.y = p2Pos.yaw
      }

      // Escort handcuffed thief into SecurityHQ (Comisaría) doors
      if (t >= 40.6 && t < 43.3) {
        const bookP = smoothstep(40.6, 43.2, t)
        if (thiefRef.current) {
          thiefRef.current.visible = true
          thiefRef.current.position.set(
            THREE.MathUtils.lerp(148.5, 158.5, bookP),
            0,
            THREE.MathUtils.lerp(-20.5, -24.2, bookP),
          )
          thiefRef.current.rotation.y = Math.PI * 0.65
          thiefPoseRef.current = 'cuffed'
        }
        if (officer1Ref.current) {
          officer1Ref.current.visible = true
          officer1Ref.current.position.set(
            THREE.MathUtils.lerp(147.6, 157.6, bookP),
            0,
            THREE.MathUtils.lerp(-20.5, -24.2, bookP),
          )
          officer1Ref.current.rotation.y = Math.PI * 0.65
          officer1PoseRef.current = 'walk'
        }
      } else {
        if (thiefRef.current) thiefRef.current.visible = false
        if (officer1Ref.current) officer1Ref.current.visible = false
      }
      return
    }

    // PHASE 5: BRIEF PAUSE AT COMISARÍA BEFORE NEXT HEIST LOOP (43.5s - 48s)
    sirensOnRef.current = false
    if (getawayRef.current) getawayRef.current.visible = false
    if (thiefRef.current) thiefRef.current.visible = false
    if (officer1Ref.current) officer1Ref.current.visible = false
    if (officer2Ref.current) officer2Ref.current.visible = false
    if (droppedBagRef.current) droppedBagRef.current.visible = false
    if (patrol1Ref.current) {
      patrol1Ref.current.position.set(154, 0, -20.5)
      patrol1Ref.current.rotation.y = 0
    }
    if (patrol2Ref.current) {
      patrol2Ref.current.position.set(146.5, 0, -20.5)
      patrol2Ref.current.rotation.y = 0
    }
  })

  return (
    <group>
      <GetawayCar carRef={getawayRef} />
      <PatrolCar carRef={patrol1Ref} sirensOnRef={sirensOnRef} phaseOffset={0} />
      <PatrolCar carRef={patrol2Ref} sirensOnRef={sirensOnRef} phaseOffset={2.1} />

      <ActionCharacter charRef={thiefRef} role="thief" poseRef={thiefPoseRef} />
      <ActionCharacter charRef={officer1Ref} role="officer" poseRef={officer1PoseRef} />
      <ActionCharacter charRef={officer2Ref} role="officer" poseRef={officer2PoseRef} />

      {/* Dropped loot bag evidence on the asphalt */}
      <group ref={droppedBagRef} visible={false}>
        <mesh castShadow>
          <sphereGeometry args={[0.24, 10, 10]} />
          <meshStandardMaterial color="#b59d6e" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.04, 0.22]}>
          <boxGeometry args={[0.09, 0.11, 0.02]} />
          <meshBasicMaterial color="#ffd84a" toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
