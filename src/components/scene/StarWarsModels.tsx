import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Html, useCursor } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { createHullPlatingTextures } from '../../lib/textures'

// Shared cached procedural hull textures so all Star Wars craft share GPU memory
let cachedHullTextures: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null
function getHullTextures() {
  if (!cachedHullTextures) {
    cachedHullTextures = createHullPlatingTextures(77)
  }
  return cachedHullTextures
}

/* ============================================================================
 * 1. LIGHTSABER EASTER EGG (Graflex-inspired realistic chrome & plasma blade)
 * ========================================================================== */
export function LightsaberEgg({ position }: { position: [number, number, number] }) {
  const [active, setActive] = useState(false)
  const [hovered, setHovered] = useState(false)
  const blade = useRef<THREE.Group>(null)
  const flare = useRef<THREE.Mesh>(null)
  const light = useRef<THREE.PointLight>(null)
  useCursor(hovered)

  useFrame(({ clock }, delta) => {
    if (!blade.current) return
    const target = active ? 1 : 0.001
    const next = THREE.MathUtils.damp(blade.current.scale.y, target, 18, delta)
    const flicker = active
      ? 0.965 + Math.sin(clock.elapsedTime * 42) * 0.02 + Math.sin(clock.elapsedTime * 13.7) * 0.015
      : 1
    blade.current.scale.set(flicker, next, flicker)
    if (flare.current) {
      flare.current.scale.setScalar(next * (0.9 + Math.sin(clock.elapsedTime * 31) * 0.1))
      flare.current.visible = next > 0.02
    }
    if (light.current) light.current.intensity = 28 * next * flicker
  })

  return (
    <group position={position} scale={0.76}>
      {/* Beveled museum/holocron display pedestal */}
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.06, 0.56]} />
        <meshStandardMaterial color="#182228" metalness={0.72} roughness={0.34} />
      </mesh>
      <mesh position={[0, 0.075, 0]} castShadow>
        <boxGeometry args={[0.58, 0.035, 0.44]} />
        <meshStandardMaterial color="#25323a" metalness={0.78} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.095, 0.2]}>
        <boxGeometry args={[0.44, 0.016, 0.04]} />
        <meshBasicMaterial color={active ? '#9af0ff' : '#64c9dc'} transparent opacity={0.8} toneMapped={false} />
      </mesh>
      {/* Pedestal cradle prongs */}
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.22, 0]} rotation={[0, 0, x < 0 ? -0.2 : 0.2]}>
          <boxGeometry args={[0.032, 0.27, 0.14]} />
          <meshStandardMaterial color="#3c4e57" metalness={0.82} roughness={0.26} />
        </mesh>
      ))}

      {/* Pommel cap + D-ring */}
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[0.086, 0.082, 0.045, 20]} />
        <meshStandardMaterial color="#adb9bf" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0, 0.078, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.045, 0.009, 8, 18]} />
        <meshStandardMaterial color="#c4cfd4" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Main machined chrome hilt tube */}
      <mesh position={[0, 0.39, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.076, 0.54, 24]} />
        <meshStandardMaterial color="#d2dce0" metalness={0.94} roughness={0.14} />
      </mesh>

      {/* 7 radial black rubber T-track grip strips */}
      {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
        const angle = (idx / 7) * Math.PI * 2
        return (
          <mesh
            key={`grip-${idx}`}
            position={[Math.cos(angle) * 0.079, 0.22, Math.sin(angle) * 0.079]}
            rotation={[0, -angle, 0]}
          >
            <boxGeometry args={[0.018, 0.21, 0.016]} />
            <meshStandardMaterial color="#121518" roughness={0.82} metalness={0.15} />
          </mesh>
        )
      })}

      {/* Center activation clamp collar & circuit box */}
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.075, 22]} />
        <meshStandardMaterial color="#9aa7ad" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.082, 0.39, 0.025]}>
        <boxGeometry args={[0.046, 0.11, 0.056]} />
        <meshStandardMaterial color="#1a2126" metalness={0.72} roughness={0.3} />
      </mesh>
      {/* Copper circuit plate on clamp box */}
      <mesh position={[0.107, 0.39, 0.025]}>
        <boxGeometry args={[0.008, 0.082, 0.036]} />
        <meshStandardMaterial color="#c78b4b" metalness={0.88} roughness={0.24} />
      </mesh>
      {/* Red activation stud */}
      <mesh position={[0.068, 0.52, 0.05]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.017, 0.017, 0.038, 12]} />
        <meshStandardMaterial
          color={active ? '#ff5544' : '#9c2d24'}
          emissive={active ? '#ff4433' : '#220806'}
          emissiveIntensity={active ? 1.4 : 0.2}
          metalness={0.6}
          roughness={0.28}
        />
      </mesh>

      {/* Brass/copper choke neck & fluted rings */}
      <mesh position={[0, 0.56, 0]}>
        <cylinderGeometry args={[0.058, 0.066, 0.075, 20]} />
        <meshStandardMaterial color="#b88d52" metalness={0.9} roughness={0.22} />
      </mesh>
      {[0.53, 0.59].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.074, 0.009, 8, 24]} />
          <meshStandardMaterial color="#c6d0d5" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}

      {/* Emitter shroud with beveled crown & bunny ears */}
      <mesh position={[0, 0.665, 0]}>
        <cylinderGeometry args={[0.098, 0.074, 0.14, 24]} />
        <meshStandardMaterial color="#c5d0d5" metalness={0.93} roughness={0.16} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.088, 0.095, 0.04, 24]} />
        <meshStandardMaterial color="#232c32" metalness={0.8} roughness={0.26} />
      </mesh>
      {[-0.084, 0.084].map((x) => (
        <mesh key={`ear-${x}`} position={[x, 0.74, 0]} rotation={[0, 0, x < 0 ? 0.14 : -0.14]}>
          <boxGeometry args={[0.022, 0.14, 0.05]} />
          <meshStandardMaterial color="#b6c2c8" metalness={0.92} roughness={0.18} />
        </mesh>
      ))}
      <mesh position={[0, 0.742, 0]}>
        <cylinderGeometry args={[0.062, 0.072, 0.026, 20]} />
        <meshBasicMaterial color={active ? '#e6fbff' : '#26363e'} toneMapped={false} />
      </mesh>

      {/* Emitter plasma lens flare */}
      <mesh ref={flare} position={[0, 0.78, 0]} visible={false}>
        <sphereGeometry args={[0.14, 14, 14]} />
        <meshBasicMaterial
          color="#b2f0ff"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Multi-layered volumetric plasma blade */}
      <group ref={blade} position={[0, 0.75, 0]} scale={[1, 0.001, 1]}>
        {/* Blinding white inner plasma core */}
        <mesh position={[0, 2.25, 0]}>
          <cylinderGeometry args={[0.022, 0.028, 4.45, 14]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        <mesh position={[0, 4.48, 0]}>
          <sphereGeometry args={[0.023, 12, 12]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        {/* Intense cyan inner sheath */}
        <mesh position={[0, 2.25, 0]}>
          <cylinderGeometry args={[0.054, 0.066, 4.48, 16]} />
          <meshBasicMaterial
            color="#58cbff"
            toneMapped={false}
            transparent
            opacity={0.72}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Outer soft volumetric bloom */}
        <mesh position={[0, 2.25, 0]}>
          <cylinderGeometry args={[0.14, 0.16, 4.56, 16]} />
          <meshBasicMaterial
            color="#2aa2ff"
            toneMapped={false}
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Tapered plasma tip */}
        <mesh position={[0, 4.56, 0]}>
          <coneGeometry args={[0.054, 0.24, 14]} />
          <meshBasicMaterial
            color="#9ce8ff"
            toneMapped={false}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>

      <pointLight ref={light} position={[0, 2.4, 0]} color="#68d0ff" intensity={0} distance={22} decay={2} />

      {/* Invisible click hitbox */}
      <mesh
        position={[0, 1.0, 0]}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          setActive((value) => !value)
        }}
      >
        <sphereGeometry args={[1.2, 12, 12]} />
        <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
      </mesh>

      {active && (
        <Html position={[0, 6.0, 0]} center zIndexRange={[18, 0]} style={{ pointerEvents: 'none' }}>
          <div className="easter-tip">Que la Fuerza te acompañe.</div>
        </Html>
      )}
    </group>
  )
}

/* ============================================================================
 * 2. T-65B X-WING STARFIGHTER (Sculpted fuselage, Red Five markings, S-Foils)
 * ========================================================================== */
function XWingModel({ attackMode = 0.7 }: { attackMode?: number }) {
  const { map: hullMap, bumpMap: hullBump } = useMemo(() => getHullTextures(), [])

  // Tapered sculpted wing geometry (swept leading edge like real T-65B)
  const wingGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.85, 0)
    shape.lineTo(1.25, 0)
    shape.lineTo(0.82, 2.15)
    shape.lineTo(-0.55, 2.15)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
    geo.rotateX(-Math.PI / 2)
    return geo
  }, [])

  // Sloped nose cone / forward fuselage profile
  const noseGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.11, 0.36, 2.35, 6)
    geo.rotateZ(-Math.PI / 2)
    geo.scale(1, 0.74, 0.96)
    return geo
  }, [])

  const sFoilAngle = 0.14 + attackMode * 0.24

  return (
    <group>
      {/* Rear main fuselage block (hexagonal armored body) */}
      <mesh position={[-0.75, 0.82, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.78, 1, 1.02]} castShadow>
        <cylinderGeometry args={[0.37, 0.4, 2.05, 6]} />
        <meshStandardMaterial
          color="#d4d7d0"
          map={hullMap}
          bumpMap={hullBump}
          bumpScale={0.025}
          roughness={0.52}
          metalness={0.34}
        />
      </mesh>

      {/* Tapered forward fuselage & nose */}
      <mesh position={[1.42, 0.81, 0]} geometry={noseGeo} castShadow>
        <meshStandardMaterial
          color="#d8dbd4"
          map={hullMap}
          bumpMap={hullBump}
          bumpScale={0.02}
          roughness={0.48}
          metalness={0.34}
        />
      </mesh>
      {/* Dark sensor nose tip */}
      <mesh position={[2.68, 0.81, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.115, 0.28, 12]} />
        <meshStandardMaterial color="#3c454a" roughness={0.38} metalness={0.72} />
      </mesh>
      {/* Red Five nose stripe & cheek panels */}
      {[-1, 1].map((side) => (
        <group key={`nose-${side}`}>
          <mesh position={[0.95, 0.82, side * 0.295]} rotation={[0, side * -0.1, 0]}>
            <boxGeometry args={[1.6, 0.085, 0.025]} />
            <meshStandardMaterial color="#a63c2e" roughness={0.62} metalness={0.18} />
          </mesh>
          {/* Proton torpedo launcher port */}
          <mesh position={[0.42, 0.67, side * 0.27]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.042, 0.042, 0.16, 10]} />
            <meshStandardMaterial color="#252e33" roughness={0.45} metalness={0.7} />
          </mesh>
        </group>
      ))}
      {/* Nose dorsal targeting hood */}
      <mesh position={[1.45, 0.99, 0]}>
        <boxGeometry args={[0.72, 0.05, 0.22]} />
        <meshStandardMaterial color="#7e878b" roughness={0.55} metalness={0.45} />
      </mesh>

      {/* Sloped faceted cockpit canopy with clearcoat glass & Rebel pilot */}
      <group position={[0.18, 1.07, 0]}>
        {/* Rear armored canopy fairing */}
        <mesh position={[-0.36, 0.04, 0]}>
          <boxGeometry args={[0.42, 0.26, 0.5]} />
          <meshStandardMaterial color="#c0c5be" roughness={0.5} metalness={0.38} />
        </mesh>
        {/* Main glass canopy */}
        <mesh position={[0.14, 0.02, 0]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.82, 0.26, 0.46]} />
          <meshPhysicalMaterial
            color="#102530"
            roughness={0.08}
            metalness={0.25}
            clearcoat={1}
            clearcoatRoughness={0.06}
            transparent
            opacity={0.78}
          />
        </mesh>
        {/* Angled front windshield */}
        <mesh position={[0.64, -0.05, 0]} rotation={[0, 0, -0.52]}>
          <boxGeometry args={[0.38, 0.22, 0.42]} />
          <meshPhysicalMaterial
            color="#102530"
            roughness={0.08}
            metalness={0.25}
            clearcoat={1}
            clearcoatRoughness={0.06}
            transparent
            opacity={0.8}
          />
        </mesh>
        {/* Canopy structural frame struts */}
        {[-0.14, 0.26, 0.55].map((x) => (
          <mesh key={`frame-${x}`} position={[x, 0.04, 0]} rotation={[0, 0, -0.18]}>
            <boxGeometry args={[0.032, 0.29, 0.5]} />
            <meshStandardMaterial color="#8c9599" roughness={0.42} metalness={0.58} />
          </mesh>
        ))}
        {/* Rebel pilot silhouette & white helmet inside cockpit */}
        <mesh position={[0.04, -0.04, 0]}>
          <boxGeometry args={[0.2, 0.18, 0.22]} />
          <meshStandardMaterial color="#d46224" roughness={0.75} />
        </mesh>
        <mesh position={[0.07, 0.09, 0]}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <meshStandardMaterial color="#e6eaec" roughness={0.25} metalness={0.35} />
        </mesh>
        <mesh position={[0.14, 0.09, 0]}>
          <boxGeometry args={[0.04, 0.045, 0.11]} />
          <meshStandardMaterial color="#f5a623" roughness={0.2} metalness={0.6} />
        </mesh>
      </group>

      {/* Astromech Droid R2-D2 in recessed dorsal socket */}
      <group position={[-0.58, 1.07, 0]}>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.21, 0.22, 0.08, 16]} />
          <meshStandardMaterial color="#3c464c" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.175, 0.185, 0.16, 16]} />
          <meshStandardMaterial color="#d6dde0" roughness={0.35} metalness={0.45} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#c4cfd5" roughness={0.22} metalness={0.78} />
        </mesh>
        {/* R2 blue dome panels & photoreceptor */}
        {[0, 1.1, 2.2, 3.3, 4.4, 5.4].map((a) => (
          <mesh key={`r2p-${a}`} position={[Math.cos(a) * 0.168, 0.21, Math.sin(a) * 0.168]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.02, 0.065, 0.065]} />
            <meshStandardMaterial color="#235c9c" roughness={0.35} metalness={0.5} />
          </mesh>
        ))}
        <mesh position={[0.168, 0.23, 0]}>
          <boxGeometry args={[0.03, 0.055, 0.055]} />
          <meshStandardMaterial color="#11161b" roughness={0.15} metalness={0.8} />
        </mesh>
        <mesh position={[0.175, 0.19, 0.055]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ff4e42" toneMapped={false} />
        </mesh>
      </group>

      {/* Four S-Foil Wings (Attack X-formation) */}
      {[-1, 1].map((zSign) =>
        [-1, 1].map((ySign) => (
          <group
            key={`${zSign}-${ySign}`}
            position={[-0.78, 0.82 + ySign * 0.14, zSign * 0.34]}
            rotation={[zSign * ySign * sFoilAngle, 0, 0]}
          >
            {/* Sculpted swept wing panel */}
            <mesh
              geometry={wingGeo}
              position={[0, -0.025, 0]}
              scale={[1, 1, zSign]}
              castShadow
            >
              <meshStandardMaterial
                color="#cfd3cc"
                map={hullMap}
                bumpMap={hullBump}
                bumpScale={0.025}
                roughness={0.54}
                metalness={0.32}
              />
            </mesh>

            {/* Red Five squadron stripes (neatly fitted inside swept wing chord) */}
            {[0.68, 0.88, 1.08, 1.28, 1.48].map((offset, idx) => (
              <mesh key={`r5-${idx}`} position={[0.04, ySign * 0.042, zSign * offset]}>
                <boxGeometry args={[0.42, 0.014, 0.085]} />
                <meshStandardMaterial color="#a63628" roughness={0.58} metalness={0.22} />
              </mesh>
            ))}

            {/* Armored heat-sink radiator plate on wing root */}
            <mesh position={[-0.14, ySign * 0.042, zSign * 0.42]}>
              <boxGeometry args={[0.72, 0.024, 0.34]} />
              <meshStandardMaterial color="#737d82" roughness={0.5} metalness={0.55} />
            </mesh>

            {/* Incom 4L4 Fusial Thrust Engine Nacelle (clearly separated per S-foil) */}
            <group position={[-0.3, ySign * 0.14, zSign * 0.42]}>
              {/* Main cylindrical cowling */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.19, 0.2, 1.32, 16]} />
                <meshStandardMaterial color="#7e888d" roughness={0.42} metalness={0.64} />
              </mesh>
              {/* Dark intake ring & turbine face */}
              <mesh position={[0.66, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.185, 0.026, 8, 20]} />
                <meshStandardMaterial color="#b4bec2" roughness={0.3} metalness={0.78} />
              </mesh>
              <mesh position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.165, 0.165, 0.05, 14]} />
                <meshStandardMaterial color="#1a2126" roughness={0.4} metalness={0.7} />
              </mesh>
              {/* Rear thruster nozzle */}
              <mesh position={[-0.84, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.14, 0.18, 0.4, 14]} />
                <meshStandardMaterial color="#3c464c" roughness={0.38} metalness={0.75} />
              </mesh>
              {/* Glowing pink-orange ion exhaust core */}
              <mesh position={[-1.05, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <circleGeometry args={[0.13, 14]} />
                <meshBasicMaterial color="#ff9270" toneMapped={false} />
              </mesh>
              <mesh position={[-1.06, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
                <circleGeometry args={[0.075, 12]} />
                <meshBasicMaterial color="#fff4ec" toneMapped={false} />
              </mesh>
              {/* Dual-layer glowing ion thrust plume when flying */}
              {attackMode > 0.75 && (
                <group position={[-1.06, 0, 0]}>
                  <mesh position={[-0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <coneGeometry args={[0.11, 0.95, 12]} />
                    <meshBasicMaterial
                      color="#fff0dd"
                      transparent
                      opacity={0.78}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </mesh>
                  <mesh position={[-0.72, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <coneGeometry args={[0.18, 1.55, 12]} />
                    <meshBasicMaterial
                      color="#ff5e3a"
                      transparent
                      opacity={0.48}
                      blending={THREE.AdditiveBlending}
                      depthWrite={false}
                      toneMapped={false}
                    />
                  </mesh>
                </group>
              )}
            </group>

            {/* KX9 Wingtip Laser Cannon Assembly */}
            <group position={[0.15, 0.01, zSign * 2.15]}>
              {/* Cannon housing pod */}
              <mesh position={[-0.12, 0, 0]}>
                <boxGeometry args={[0.92, 0.13, 0.15]} />
                <meshStandardMaterial color="#b4bab5" roughness={0.48} metalness={0.46} />
              </mesh>
              {/* Main long barrel */}
              <mesh position={[1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.028, 0.044, 1.65, 10]} />
                <meshStandardMaterial color="#4b555c" roughness={0.34} metalness={0.78} />
              </mesh>
              {/* Mid cooling collar */}
              <mesh position={[0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.06, 0.06, 0.16, 10]} />
                <meshStandardMaterial color="#8f9a9f" roughness={0.35} metalness={0.72} />
              </mesh>
              {/* Flash suppressor muzzle & prongs */}
              <mesh position={[1.92, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.052, 0.042, 0.16, 10]} />
                <meshStandardMaterial color="#9aa5aa" roughness={0.3} metalness={0.8} />
              </mesh>
              <mesh position={[2.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.012, 0.016, 0.24, 8]} />
                <meshBasicMaterial color="#ffd4b0" toneMapped={false} />
              </mesh>
              {/* Stabilizer fin */}
              <mesh position={[0.35, ySign * 0.09, 0]}>
                <boxGeometry args={[0.7, 0.12, 0.022]} />
                <meshStandardMaterial color="#8d969a" roughness={0.5} metalness={0.5} />
              </mesh>
            </group>
          </group>
        )),
      )}

      {/* Rear hyperdrive core & dorsal fin */}
      <mesh position={[-1.82, 0.82, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.29, 0.28, 14]} />
        <meshStandardMaterial color="#4e5960" roughness={0.4} metalness={0.72} />
      </mesh>
      <mesh position={[-1.97, 0.82, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <circleGeometry args={[0.16, 14]} />
        <meshBasicMaterial color="#ffb07a" toneMapped={false} />
      </mesh>
    </group>
  )
}

export function XWingEgg({ position }: { position: [number, number, number] }) {
  const [flying, setFlying] = useState(false)
  const [hovered, setHovered] = useState(false)
  const group = useRef<THREE.Group>(null)
  const started = useRef(0)
  useCursor(hovered)

  useFrame(({ clock }, delta) => {
    if (!group.current) return
    if (!flying) {
      group.current.position.x = THREE.MathUtils.damp(group.current.position.x, 0, 5, delta)
      group.current.position.z = THREE.MathUtils.damp(group.current.position.z, 0, 5, delta)
      group.current.position.y = Math.sin(clock.elapsedTime * 1.4) * 0.035
      group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, 0.35, 5, delta)
      group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, 0, 5, delta)
      group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, 0, 5, delta)
      started.current = 0
      return
    }

    if (started.current === 0) started.current = clock.elapsedTime
    const t = clock.elapsedTime - started.current
    if (t > 12) {
      setFlying(false)
      return
    }
    const height = Math.min(2 + t * 4.8, 32)
    const orbit = Math.min(t * 0.8, 8)
    group.current.position.set(Math.sin(t * 0.65) * (4 + orbit), height, Math.cos(t * 0.65) * (4 + orbit) - 4)
    group.current.rotation.y = t * 0.85
    group.current.rotation.x = Math.sin(t * 0.85) * 0.16
    group.current.rotation.z = Math.sin(t * 0.8) * 0.24
  })

  return (
    <group position={position}>
      {/* Detailed illuminated landing pad */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[4.2, 48]} />
        <meshStandardMaterial color="#1d272e" roughness={0.78} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.86, 4.12, 48]} />
        <meshBasicMaterial color="#7fb8c8" transparent opacity={0.62} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.55, 2.66, 40]} />
        <meshBasicMaterial color="#b0a0ff" transparent opacity={0.42} toneMapped={false} />
      </mesh>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
        const angle = (index / 8) * Math.PI * 2
        return (
          <mesh key={index} position={[Math.cos(angle) * 3.58, 0.05, Math.sin(angle) * 3.58]}>
            <sphereGeometry args={[0.075, 8, 8]} />
            <meshBasicMaterial color="#c9f2ff" toneMapped={false} />
          </mesh>
        )
      })}

      <group
        ref={group}
        rotation={[0, 0.35, 0]}
        scale={1.68}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation()
          if (!flying) {
            started.current = 0
            setFlying(true)
          }
        }}
      >
        <XWingModel attackMode={flying ? 1 : 0.65} />
        <mesh position={[0, 0.85, 0]}>
          <sphereGeometry args={[3.6, 12, 12]} />
          <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
        </mesh>
      </group>

      {flying && (
        <Html position={[0, 7.5, 0]} center zIndexRange={[18, 0]} style={{ pointerEvents: 'none' }}>
          <div className="easter-tip">Despegue autorizado.</div>
        </Html>
      )}
    </group>
  )
}

/* ============================================================================
 * 3. MILLENNIUM FALCON (YT-1300 Corellian Light Freighter)
 *    Faithfully sculpted to match the classic OT filming miniature:
 *    - Beveled saucer hull with weathered durasteel plating & bump map
 *    - Tapered twin forward mandibles with recessed circular mechanical pits
 *    - Offset starboard cockpit corridor & faceted greenhouse conical cockpit
 *    - Port dorsal circular rectenna radar dish (animated subtle scan)
 *    - Central dorsal & ventral quad laser turret
 *    - 6 rear circular heat-exhaust vents
 *    - Port & starboard circular docking airlock rings
 *    - Wrap-around glowing cyan sublight ion drive bank with thruster baffles
 * ========================================================================== */
export function MillenniumFalconModel({ boosting = false }: { boosting?: boolean }) {
  const { map: hullMap, bumpMap: hullBump } = useMemo(() => getHullTextures(), [])
  const dishRef = useRef<THREE.Group>(null)
  const engineGlowRef = useRef<THREE.MeshBasicMaterial>(null)
  const plumeGroupRef = useRef<THREE.Group>(null)

  // Sculpted tapered forward mandible geometry (port & starboard)
  const mandibleGeo = useMemo(() => {
    const shape = new THREE.Shape()
    // Local X = forward length, Local Y = width along Z
    shape.moveTo(0, -0.78)
    shape.lineTo(2.95, -0.34)
    shape.lineTo(2.95, 0.24)
    shape.lineTo(0, 0.52)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
    geo.rotateX(-Math.PI / 2)
    geo.translate(0, -0.17, 0)
    return geo
  }, [])

  // Concave parabolic rectenna sensor dish profile
  const dishGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(0.18, 0.02),
      new THREE.Vector2(0.38, 0.08),
      new THREE.Vector2(0.56, 0.19),
      new THREE.Vector2(0.68, 0.32),
    ]
    return new THREE.LatheGeometry(pts, 28)
  }, [])

  // Wrap-around rear sublight ion drive arc (curved open cylinder segment facing -X)
  const engineArcGeo = useMemo(() => {
    // thetaStart & thetaLength around -X (angle PI in Three.js cylinder is -Z? Let's orient via group rotation)
    return new THREE.CylinderGeometry(3.17, 3.17, 0.23, 36, 1, true, -0.78, 1.56)
  }, [])

  const engineCoreGeo = useMemo(() => {
    return new THREE.CylinderGeometry(3.19, 3.19, 0.12, 36, 1, true, -0.74, 1.48)
  }, [])

  const hullMatProps = useMemo(
    () => ({
      color: '#cfd2cb',
      map: hullMap,
      bumpMap: hullBump,
      bumpScale: 0.04,
      roughness: 0.62,
      metalness: 0.32,
    }),
    [hullMap, hullBump],
  )

  useFrame(({ clock }) => {
    if (dishRef.current) {
      dishRef.current.rotation.y = -0.35 + Math.sin(clock.elapsedTime * 0.55) * 0.28
    }
    const pulse = 0.9 + Math.sin(clock.elapsedTime * (boosting ? 28 : 13)) * 0.1
    if (engineGlowRef.current) {
      engineGlowRef.current.opacity = (boosting ? 1.0 : 0.92) * pulse
    }
    if (plumeGroupRef.current) {
      const boostScale = boosting ? 1.38 : 1.0
      plumeGroupRef.current.scale.set(boostScale * (0.96 + pulse * 0.05), 1, 1)
    }
  })

  return (
    <group>
      {/* ================= MAIN SAUCER HULL ================= */}
      {/* Upper beveled saucer deck */}
      <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.35, 3.12, 0.34, 48]} />
        <meshStandardMaterial {...hullMatProps} />
      </mesh>
      {/* Mid armored hull sidewall */}
      <mesh position={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[3.14, 3.14, 0.18, 48]} />
        <meshStandardMaterial color="#707877" map={hullMap} bumpMap={hullBump} bumpScale={0.05} roughness={0.58} metalness={0.48} />
      </mesh>
      {/* Lower beveled saucer belly */}
      <mesh position={[0, -0.24, 0]} castShadow>
        <cylinderGeometry args={[3.12, 2.35, 0.32, 48]} />
        <meshStandardMaterial {...hullMatProps} color="#b8bcb5" />
      </mesh>

      {/* Raised dorsal armored plating ring & central spine */}
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[1.08, 1.24, 0.11, 32]} />
        <meshStandardMaterial {...hullMatProps} color="#c4c8c1" />
      </mesh>
      {/* Forward raised dorsal bridge/corridor between saucer & mandibles */}
      <mesh position={[1.45, 0.31, 0]} rotation={[0, 0, -0.05]} castShadow>
        <boxGeometry args={[2.05, 0.28, 1.08]} />
        <meshStandardMaterial {...hullMatProps} color="#c8ccc4" />
      </mesh>
      {/* Recessed central cargo bay notch between mandibles */}
      <mesh position={[2.28, 0.0, 0]}>
        <boxGeometry args={[0.72, 0.34, 0.72]} />
        <meshStandardMaterial color="#343c40" roughness={0.65} metalness={0.55} />
      </mesh>

      {/* ================= TWIN FORWARD MANDIBLES ================= */}
      {[-1, 1].map((side) => (
        <group key={`mandible-${side}`} position={[1.65, 0.02, side * 1.12]}>
          {/* Main tapered mandible body */}
          <mesh
            geometry={mandibleGeo}
            scale={[1, 1, side]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial {...hullMatProps} />
          </mesh>

          {/* Weathered oxide-red hull stripe accent (matching reference image) */}
          <mesh position={[0.42, 0.255, side * -0.14]} rotation={[0, side * 0.1, 0]}>
            <boxGeometry args={[0.52, 0.022, 0.36]} />
            <meshStandardMaterial color="#8f4337" roughness={0.7} metalness={0.2} />
          </mesh>

          {/* 2 Recessed circular mechanical maintenance pits per mandible */}
          {[0.88, 1.65].map((mx, idx) => (
            <group key={`pit-${idx}`} position={[mx, 0.245, side * -0.06]}>
              <mesh>
                <cylinderGeometry args={[0.24 - idx * 0.03, 0.24 - idx * 0.03, 0.03, 18]} />
                <meshStandardMaterial color="#252c2f" roughness={0.75} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.24 - idx * 0.03, 0.024, 6, 20]} />
                <meshStandardMaterial color="#8d9592" roughness={0.52} metalness={0.5} />
              </mesh>
              {/* Mechanical crossbars inside pit */}
              <mesh position={[0, 0.016, 0]}>
                <boxGeometry args={[0.36 - idx * 0.05, 0.018, 0.035]} />
                <meshStandardMaterial color="#586163" roughness={0.5} metalness={0.6} />
              </mesh>
              <mesh position={[0, 0.016, 0]} rotation={[0, Math.PI / 2, 0]}>
                <boxGeometry args={[0.36 - idx * 0.05, 0.018, 0.035]} />
                <meshStandardMaterial color="#586163" roughness={0.5} metalness={0.6} />
              </mesh>
            </group>
          ))}

          {/* Front docking floodlight & armored bumper at mandible tip */}
          <mesh position={[2.95, 0.0, side * -0.04]}>
            <boxGeometry args={[0.14, 0.28, 0.56]} />
            <meshStandardMaterial color="#454e52" roughness={0.5} metalness={0.62} />
          </mesh>
          <mesh position={[3.03, 0.02, side * -0.04]}>
            <boxGeometry args={[0.04, 0.09, 0.24]} />
            <meshBasicMaterial color="#e8f6ff" toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* ================= STARBOARD COCKPIT CORRIDOR & CONICAL COCKPIT ================= */}
      <group position={[0.92, 0.06, 2.26]} rotation={[0, -0.34, 0]}>
        {/* Cylindrical access corridor tube */}
        <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.48, 0.56, 2.15, 20]} />
          <meshStandardMaterial {...hullMatProps} color="#c9cdc6" />
        </mesh>
        {/* Structural collar rings along cockpit tube */}
        {[-0.25, 0.45, 1.15].map((cx) => (
          <mesh key={`collar-${cx}`} position={[cx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.52, 0.032, 8, 22]} />
            <meshStandardMaterial color="#7e8786" roughness={0.48} metalness={0.58} />
          </mesh>
        ))}

        {/* Iconic conical cockpit nose module */}
        <group position={[1.92, 0, 0]}>
          {/* Solid armored cockpit collar */}
          <mesh position={[-0.24, 0, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.44, 0.49, 0.46, 18]} />
            <meshStandardMaterial {...hullMatProps} color="#c5c9c2" />
          </mesh>
          {/* Dark tinted greenhouse glass cone */}
          <mesh position={[0.26, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <cylinderGeometry args={[0.21, 0.43, 0.58, 16]} />
            <meshPhysicalMaterial
              color="#0d1b24"
              roughness={0.08}
              metalness={0.3}
              clearcoat={1}
              clearcoatRoughness={0.05}
              emissive="#2b4554"
              emissiveIntensity={0.45}
            />
          </mesh>
          {/* Front circular viewport glass */}
          <mesh position={[0.555, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <circleGeometry args={[0.2, 16]} />
            <meshPhysicalMaterial
              color="#0c1922"
              roughness={0.08}
              metalness={0.35}
              clearcoat={1}
              emissive="#3a5e70"
              emissiveIntensity={0.55}
            />
          </mesh>
          {/* Iconic metallic window frame spokes & front ring */}
          <mesh position={[0.55, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.205, 0.022, 6, 16]} />
            <meshStandardMaterial color="#969f9d" roughness={0.4} metalness={0.65} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const a = (idx / 6) * Math.PI * 2 + 0.25
            return (
              <mesh
                key={`spoke-${idx}`}
                position={[0.26, Math.sin(a) * 0.31, Math.cos(a) * 0.31]}
                rotation={[a, 0, -0.34]}
              >
                <boxGeometry args={[0.6, 0.024, 0.026]} />
                <meshStandardMaterial color="#8f9896" roughness={0.42} metalness={0.62} />
              </mesh>
            )
          })}
        </group>
      </group>

      {/* ================= PORT DORSAL CIRCULAR RECTENNA RADAR DISH ================= */}
      <group position={[1.08, 0.48, -1.22]}>
        {/* Armored mounting base */}
        <mesh position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.22, 0.28, 0.14, 14]} />
          <meshStandardMaterial color="#6e7777" roughness={0.5} metalness={0.55} />
        </mesh>
        {/* Gimbal mast */}
        <mesh position={[0, 0.28, 0]} rotation={[0.18, 0, -0.14]}>
          <cylinderGeometry args={[0.065, 0.085, 0.38, 10]} />
          <meshStandardMaterial color="#87908f" roughness={0.45} metalness={0.65} />
        </mesh>
        {/* Scanning dish assembly */}
        <group ref={dishRef} position={[0.04, 0.56, 0]} rotation={[0.42, -0.35, -0.95]}>
          <mesh geometry={dishGeo} castShadow>
            <meshStandardMaterial
              color="#aeb5b0"
              roughness={0.52}
              metalness={0.52}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* Dish outer structural rim */}
          <mesh position={[0, 0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.68, 0.025, 8, 28]} />
            <meshStandardMaterial color="#757f7e" roughness={0.42} metalness={0.68} />
          </mesh>
          {/* Central receiver emitter horn & tripod */}
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.04, 0.07, 0.38, 10]} />
            <meshStandardMaterial color="#596263" roughness={0.4} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0.42, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color="#9aa4a2" roughness={0.32} metalness={0.78} />
          </mesh>
        </group>
      </group>

      {/* ================= CENTRAL DORSAL QUAD LASER TURRET ================= */}
      <group position={[0, 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.48, 0.56, 0.12, 20]} />
          <meshStandardMaterial color="#9ea49e" roughness={0.5} metalness={0.48} />
        </mesh>
        {/* Red-oxide turret accent ring */}
        <mesh position={[0, 0.062, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.45, 0.032, 6, 20]} />
          <meshStandardMaterial color="#8c4236" roughness={0.65} metalness={0.25} />
        </mesh>
        {/* Recessed octagonal gunner viewport */}
        <mesh position={[0, 0.065, 0]}>
          <cylinderGeometry args={[0.3, 0.34, 0.04, 8]} />
          <meshPhysicalMaterial color="#0e1c24" roughness={0.12} metalness={0.4} clearcoat={1} />
        </mesh>
        {/* 4 Quad laser barrels */}
        <group position={[0, 0.1, 0]} rotation={[0, 0.18, 0.22]}>
          {[
            [-0.08, 0.05],
            [0.08, 0.05],
            [-0.08, -0.05],
            [0.08, -0.05],
          ].map(([bz, by], idx) => (
            <mesh key={`quad-${idx}`} position={[0.42, by, bz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.028, 0.88, 8]} />
              <meshStandardMaterial color="#4a5357" roughness={0.35} metalness={0.78} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ================= 6 REAR CIRCULAR HEAT-EXHAUST VENTS ================= */}
      {[
        [-1.18, -1.32],
        [-1.78, -0.92],
        [-2.18, -0.34],
        [-1.18, 1.32],
        [-1.78, 0.92],
        [-2.18, 0.34],
      ].map(([vx, vz], idx) => (
        <group key={`vent-${idx}`} position={[vx, 0.42, vz]}>
          <mesh>
            <cylinderGeometry args={[0.32, 0.34, 0.04, 18]} />
            <meshStandardMaterial color="#1f2528" roughness={0.82} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.32, 0.032, 6, 18]} />
            <meshStandardMaterial color="#8c9390" roughness={0.52} metalness={0.5} />
          </mesh>
          {/* Louver slats inside exhaust vent */}
          {[-0.14, 0, 0.14].map((s) => (
            <mesh key={`slat-${s}`} position={[s, 0.02, 0]}>
              <boxGeometry args={[0.035, 0.02, 0.52]} />
              <meshStandardMaterial color="#424a4d" roughness={0.6} metalness={0.55} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ================= PORT & STARBOARD DOCKING RINGS ================= */}
      {[-1, 1].map((side) => (
        <group key={`dock-${side}`} position={[-0.08, 0.0, side * 3.16]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.42, 0.5, 0.42, 18]} />
            <meshStandardMaterial {...hullMatProps} color="#b6bcb6" />
          </mesh>
          <mesh position={[0, side * 0.2, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.06, 16]} />
            <meshStandardMaterial color="#2a3236" roughness={0.6} metalness={0.6} />
          </mesh>
          <mesh position={[0, side * 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.42, 0.04, 8, 20]} />
            <meshStandardMaterial color="#7d8685" roughness={0.45} metalness={0.62} />
          </mesh>
        </group>
      ))}

      {/* ================= DORSAL HULL GREEBLES, ARMOR RIBS & CONDUIT PIPES ================= */}
      {/* Radial wedge armor seam ribs across the upper saucer */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
        const ang = (idx / 8) * Math.PI * 2 + 0.35
        return (
          <mesh
            key={`rib-${idx}`}
            position={[Math.cos(ang) * 1.95, 0.37, Math.sin(ang) * 1.95]}
            rotation={[0, -ang, -0.14]}
          >
            <boxGeometry args={[1.55, 0.045, 0.09]} />
            <meshStandardMaterial color="#8f9692" roughness={0.55} metalness={0.48} />
          </mesh>
        )
      })}

      {/* Recessed open mechanical greeble bays on dorsal saucer (matching reference photo) */}
      {[
        [-0.45, 0.43, -1.65],
        [-0.55, 0.43, 1.55],
        [0.42, 0.43, -1.92],
        [-1.38, 0.43, 0],
      ].map(([gx, gy, gz], idx) => (
        <group key={`greeble-${idx}`} position={[gx, gy, gz]}>
          <mesh>
            <boxGeometry args={[0.66, 0.06, 0.46]} />
            <meshStandardMaterial color="#252c2f" roughness={0.78} metalness={0.55} />
          </mesh>
          <mesh position={[-0.14, 0.035, 0.06]}>
            <boxGeometry args={[0.26, 0.05, 0.22]} />
            <meshStandardMaterial color="#969d99" roughness={0.52} metalness={0.52} />
          </mesh>
          <mesh position={[0.16, 0.035, -0.08]}>
            <cylinderGeometry args={[0.09, 0.09, 0.05, 10]} />
            <meshStandardMaterial color="#646d6e" roughness={0.45} metalness={0.68} />
          </mesh>
        </group>
      ))}

      {/* Inner & outer mandible recessed mechanical side trenches */}
      {[-1, 1].map((side) => (
        <group key={`trench-${side}`}>
          <mesh position={[2.85, 0.01, side * 0.56]}>
            <boxGeometry args={[2.35, 0.14, 0.08]} />
            <meshStandardMaterial color="#2a3135" roughness={0.7} metalness={0.6} />
          </mesh>
          <mesh position={[2.85, 0.01, side * 1.48]} rotation={[0, side * 0.16, 0]}>
            <boxGeometry args={[2.35, 0.14, 0.08]} />
            <meshStandardMaterial color="#2a3135" roughness={0.7} metalness={0.6} />
          </mesh>
          {/* Red-oxide weathered armor patch on rear-side saucer */}
          <mesh position={[-1.05, 0.42, side * 1.98]} rotation={[0, side * 0.45, 0]}>
            <boxGeometry args={[0.58, 0.025, 0.34]} />
            <meshStandardMaterial color="#8c4235" roughness={0.72} metalness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Ventral quad laser turret & landing gear bay housings */}
      <group position={[0, -0.43, 0]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.52, 0.1, 18]} />
          <meshStandardMaterial color="#8f9692" roughness={0.55} metalness={0.48} />
        </mesh>
        <mesh position={[0, -0.055, 0]}>
          <cylinderGeometry args={[0.26, 0.3, 0.04, 8]} />
          <meshPhysicalMaterial color="#0e1c24" roughness={0.12} metalness={0.4} clearcoat={1} />
        </mesh>
      </group>
      {/* Subtle underside repulsor lift glow for night visibility */}
      <mesh position={[0, -0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.8, 1.35, 24]} />
        <meshBasicMaterial
          color="#6ad8ff"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Navigation wingtip beacons (port red, starboard green) */}
      <mesh position={[-0.08, 0.14, -3.38]}>
        <sphereGeometry args={[0.065, 8, 8]} />
        <meshBasicMaterial color="#ff4a44" toneMapped={false} />
      </mesh>
      <mesh position={[-0.08, 0.14, 3.38]}>
        <sphereGeometry args={[0.065, 8, 8]} />
        <meshBasicMaterial color="#4eff9b" toneMapped={false} />
      </mesh>

      {/* Metallic conduit pipes across dorsal saucer */}
      {[-0.65, 0.65].map((zOff) => (
        <mesh key={`pipe-${zOff}`} position={[0.4, 0.45, zOff * 1.45]} rotation={[0, zOff * 0.25, Math.PI / 2]}>
          <cylinderGeometry args={[0.028, 0.028, 2.3, 8]} />
          <meshStandardMaterial color="#7c8584" roughness={0.42} metalness={0.72} />
        </mesh>
      ))}

      {/* ================= WIDE REAR SUBLIGHT ION DRIVE BANK (MOVIE-ACCURATE SHORT BLUE GLOW) ================= */}
      {/* Rotate cylinder arc so the glowing thruster band wraps cleanly across the -X rear edge */}
      <group rotation={[0, -Math.PI / 2, 0]}>
        {/* Bright electric-blue ion emitter strip */}
        <mesh geometry={engineArcGeo}>
          <meshBasicMaterial
            ref={engineGlowRef}
            color={boosting ? '#b8f6ff' : '#4ecaff'}
            transparent
            opacity={0.96}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        {/* White-hot core slit */}
        <mesh geometry={engineCoreGeo}>
          <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        {/* Smooth, tight feathered volumetric blue aura hugging the rear arc (no long spikes) */}
        <mesh scale={[1.035, 1.85, 1.035]} geometry={engineArcGeo}>
          <meshBasicMaterial
            color="#38bfff"
            transparent
            opacity={boosting ? 0.56 : 0.36}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <mesh scale={[1.08, 2.9, 1.08]} geometry={engineArcGeo}>
          <meshBasicMaterial
            color="#1c88ff"
            transparent
            opacity={boosting ? 0.32 : 0.18}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        {/* Vertical thruster baffles along the ion drive bank */}
        {[-0.62, -0.42, -0.22, 0, 0.22, 0.42, 0.62].map((ang) => (
          <mesh
            key={`baffle-${ang}`}
            position={[Math.sin(ang) * 3.19, 0, Math.cos(ang) * 3.19]}
            rotation={[0, ang, 0]}
          >
            <boxGeometry args={[0.055, 0.25, 0.09]} />
            <meshStandardMaterial color="#3c4448" roughness={0.45} metalness={0.72} />
          </mesh>
        ))}
      </group>

      {/* Subtle, compact feathered ion wash behind the rear arc (less than half previous length) */}
      <group ref={plumeGroupRef} rotation={[0, -Math.PI / 2, 0]}>
        <mesh scale={[1.13, 1.25, 1.13]} geometry={engineArcGeo}>
          <meshBasicMaterial
            color="#5cd4ff"
            transparent
            opacity={boosting ? 0.38 : 0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
        <mesh scale={[1.2, 0.85, 1.2]} geometry={engineArcGeo}>
          <meshBasicMaterial
            color="#1f8dff"
            transparent
            opacity={boosting ? 0.22 : 0.1}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Engine cyan-blue glow light */}
      <pointLight
        position={[-3.8, 0.0, 0]}
        color={boosting ? '#a8f4ff' : '#3ebeff'}
        intensity={boosting ? 46 : 26}
        distance={boosting ? 32 : 20}
        decay={2}
      />
    </group>
  )
}

export function MillenniumFalconFlight() {
  const flightRef = useRef<THREE.Group>(null)
  const bankRef = useRef<THREE.Group>(null)
  const [boosting, setBoosting] = useState(false)
  const [hovered, setHovered] = useState(false)
  const boostRemaining = useRef(0)
  const angle = useRef(0.62)
  useCursor(hovered)

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1)
    if (boostRemaining.current > 0) {
      boostRemaining.current = Math.max(0, boostRemaining.current - step)
      if (boostRemaining.current === 0) setBoosting(false)
    }

    const speed = boosting ? 0.24 : 0.085
    angle.current = (angle.current + speed * step) % (Math.PI * 2)
    const a = angle.current

    // Prime central skyline flight path right above Central Plaza & main avenue
    const rx = 86
    const rz = 48
    const cx = 0
    const cz = 4
    const x = cx + Math.cos(a) * rx
    const z = cz + Math.sin(a) * rz
    const y = 31 + Math.sin(a * 2 + 0.5) * 2.4 + (boosting ? 2.4 : 0)

    const tx = -Math.sin(a) * rx
    const tz = Math.cos(a) * rz
    const targetYaw = Math.atan2(-tz, tx)

    if (flightRef.current) {
      flightRef.current.position.set(x, y, z)
      const diff = Math.atan2(
        Math.sin(targetYaw - flightRef.current.rotation.y),
        Math.cos(targetYaw - flightRef.current.rotation.y),
      )
      flightRef.current.rotation.y += diff * (1 - Math.exp(-5 * step))
    }

    if (bankRef.current) {
      const targetBank = (boosting ? 0.42 : 0.24) + Math.sin(a * 2) * 0.06
      bankRef.current.rotation.x += (targetBank - bankRef.current.rotation.x) * (1 - Math.exp(-3.2 * step))
      bankRef.current.rotation.z +=
        ((-0.04 + Math.cos(a * 2) * 0.03) - bankRef.current.rotation.z) * (1 - Math.exp(-2.8 * step))
    }
  })

  return (
    <group
      ref={flightRef}
      position={[70, 31, 32]}
      scale={2.6}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        boostRemaining.current = 4.8
        setBoosting(true)
      }}
    >
      <group ref={bankRef} rotation={[0.24, 0, -0.04]}>
        <MillenniumFalconModel boosting={boosting} />
        {/* Generous click hitbox */}
        <mesh>
          <sphereGeometry args={[4.4, 12, 12]} />
          <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
        </mesh>
      </group>

      {boosting && (
        <Html position={[0, 3.2, 0]} center zIndexRange={[18, 0]} style={{ pointerEvents: 'none' }}>
          <div className="easter-tip">Nunca me digas las probabilidades.</div>
        </Html>
      )}
    </group>
  )
}

/* ============================================================================
 * 4. C-3PO & R2-D2 WALKING DUO (High-detail sculpted gold protocol droid + astromech)
 * ========================================================================== */
function C3POModel({ phase = 0 }: { phase?: number }) {
  const bodyRef = useRef<THREE.Group>(null)
  const headRef = useRef<THREE.Group>(null)
  const leftLegRef = useRef<THREE.Group>(null)
  const rightLegRef = useRef<THREE.Group>(null)
  const leftArmRef = useRef<THREE.Group>(null)
  const rightArmRef = useRef<THREE.Group>(null)

  const goldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f2cb5e',
        emissive: '#3d2c08',
        emissiveIntensity: 0.24,
        metalness: 0.78,
        roughness: 0.2,
        clearcoat: 0.85,
        clearcoatRoughness: 0.1,
      }),
    [],
  )
  const goldTrimMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c99b38',
        emissive: '#281c04',
        emissiveIntensity: 0.18,
        metalness: 0.82,
        roughness: 0.28,
      }),
    [],
  )
  const silverLegMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d8e0e6',
        emissive: '#1e252b',
        emissiveIntensity: 0.16,
        metalness: 0.82,
        roughness: 0.2,
        clearcoat: 0.6,
      }),
    [],
  )
  const darkMechMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#14171c', roughness: 0.68, metalness: 0.52 }),
    [],
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 2.5 + phase
    const stride = Math.sin(t) * 0.22
    if (leftLegRef.current) leftLegRef.current.rotation.x = stride
    if (rightLegRef.current) rightLegRef.current.rotation.x = -stride
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = -0.32 - stride * 0.3
      leftArmRef.current.rotation.z = 0.28 + Math.sin(t * 0.5) * 0.04
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = -0.4 + stride * 0.3
      rightArmRef.current.rotation.z = -0.28 - Math.sin(t * 0.5) * 0.04
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.4) * 0.2
      headRef.current.rotation.z = Math.sin(t * 0.7) * 0.05
    }
    if (bodyRef.current) {
      bodyRef.current.position.y = Math.abs(Math.sin(t)) * 0.018
    }
  })

  return (
    <group ref={bodyRef}>
      {/* Sculpted golden upper torso, clavicle plate & pectoral contour */}
      <mesh position={[0, 1.25, 0]} material={goldMat}>
        <cylinderGeometry args={[0.215, 0.185, 0.36, 20]} />
      </mesh>
      <mesh position={[0, 1.31, 0.035]} scale={[1.22, 0.78, 0.76]} material={goldMat}>
        <sphereGeometry args={[0.19, 18, 14]} />
      </mesh>
      {/* Collarbone ring & twin gold neck hydraulic pistons */}
      <mesh position={[0, 1.43, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldTrimMat}>
        <torusGeometry args={[0.105, 0.02, 8, 18]} />
      </mesh>
      {[-0.068, 0.068].map((px) => (
        <mesh key={`np-${px}`} position={[px, 1.48, 0.075]} rotation={[0.18, 0, px < 0 ? 0.16 : -0.16]} material={goldTrimMat}>
          <cylinderGeometry args={[0.012, 0.012, 0.13, 6]} />
        </mesh>
      ))}

      {/* Iconic concentric circular abdominal medallion */}
      <group position={[0, 1.14, 0.188]}>
        <mesh material={goldTrimMat}>
          <torusGeometry args={[0.074, 0.014, 8, 20]} />
        </mesh>
        <mesh position={[0, 0, 0.004]} material={goldMat}>
          <torusGeometry args={[0.044, 0.01, 8, 16]} />
        </mesh>
        <mesh position={[0, 0, -0.002]} rotation={[Math.PI / 2, 0, 0]} material={goldMat}>
          <cylinderGeometry args={[0.065, 0.065, 0.018, 16]} />
        </mesh>
      </group>

      {/* Signature exposed dark mechanical midriff with dense multi-colored wiring */}
      <mesh position={[0, 0.97, 0]} material={darkMechMat}>
        <cylinderGeometry args={[0.145, 0.14, 0.21, 16]} />
      </mesh>
      {[
        { color: '#c83e32', x: -0.088, rot: 0.26, z: 0.122 },
        { color: '#3b82d6', x: -0.046, rot: -0.18, z: 0.138 },
        { color: '#e6c24a', x: -0.005, rot: 0.14, z: 0.144 },
        { color: '#2b323a', x: 0.035, rot: -0.22, z: 0.142 },
        { color: '#c9783e', x: 0.072, rot: 0.2, z: 0.132 },
        { color: '#78848e', x: 0.102, rot: -0.28, z: 0.112 },
      ].map((wire, idx) => (
        <mesh key={`wire-${idx}`} position={[wire.x, 0.97, wire.z]} rotation={[0, 0, wire.rot]}>
          <cylinderGeometry args={[0.01, 0.01, 0.2, 6]} />
          <meshStandardMaterial color={wire.color} roughness={0.48} metalness={0.35} />
        </mesh>
      ))}

      {/* Sculpted golden pelvis & hip joints */}
      <mesh position={[0, 0.81, 0]} material={goldMat}>
        <cylinderGeometry args={[0.185, 0.145, 0.19, 16]} />
      </mesh>
      <mesh position={[0, 0.77, 0.03]} scale={[1, 0.72, 0.82]} material={goldTrimMat}>
        <sphereGeometry args={[0.14, 14, 10]} />
      </mesh>

      {/* Neck & iconic sculpted C-3PO head */}
      <mesh position={[0, 1.48, 0]} material={darkMechMat}>
        <cylinderGeometry args={[0.062, 0.078, 0.13, 12]} />
      </mesh>
      <group ref={headRef} position={[0, 1.64, 0]}>
        {/* Sculpted ovoid golden cranium */}
        <mesh scale={[0.86, 1.12, 0.94]} material={goldMat}>
          <sphereGeometry args={[0.155, 22, 18]} />
        </mesh>
        {/* Prominent central forehead crest & brow bar */}
        <mesh position={[0, 0.09, 0.01]} material={goldTrimMat}>
          <boxGeometry args={[0.022, 0.16, 0.24]} />
        </mesh>
        <mesh position={[0, 0.062, 0.132]} material={goldTrimMat}>
          <boxGeometry args={[0.185, 0.022, 0.038]} />
        </mesh>
        {/* Sculpted nose bridge */}
        <mesh position={[0, -0.005, 0.148]} material={goldMat}>
          <boxGeometry args={[0.024, 0.065, 0.028]} />
        </mesh>
        {/* Side acoustic ear discs */}
        {[-0.136, 0.136].map((ex) => (
          <mesh key={`ear-${ex}`} position={[ex, 0.0, 0]} rotation={[0, 0, Math.PI / 2]} material={goldTrimMat}>
            <cylinderGeometry args={[0.052, 0.052, 0.028, 14]} />
          </mesh>
        ))}
        {/* Prominent recessed glowing yellow photoreceptor eyes with center grille bar */}
        {[-0.052, 0.052].map((ex) => (
          <group key={`eye-${ex}`} position={[ex, 0.018, 0.144]}>
            <mesh>
              <torusGeometry args={[0.034, 0.009, 8, 16]} />
              <meshStandardMaterial color="#8f6d20" metalness={0.86} roughness={0.24} />
            </mesh>
            <mesh position={[0, 0, 0.002]}>
              <circleGeometry args={[0.03, 14]} />
              <meshBasicMaterial color="#ffe885" toneMapped={false} />
            </mesh>
            {/* Characteristic horizontal center bar across each eye */}
            <mesh position={[0, 0, 0.005]} material={goldTrimMat}>
              <boxGeometry args={[0.058, 0.007, 0.006]} />
            </mesh>
          </group>
        ))}
        {/* Recessed rectangular vocabulator mouth slit */}
        <mesh position={[0, -0.068, 0.142]} material={darkMechMat}>
          <boxGeometry args={[0.062, 0.018, 0.018]} />
        </mesh>
      </group>

      {/* Arms with shoulder bells, hydraulic elbow pistons & articulated hands */}
      {[
        { x: -0.265, ref: leftArmRef, side: -1 },
        { x: 0.265, ref: rightArmRef, side: 1 },
      ].map((arm) => (
        <group key={`c3arm-${arm.x}`} ref={arm.ref} position={[arm.x, 1.37, 0]}>
          <mesh material={goldMat}>
            <sphereGeometry args={[0.084, 14, 12]} />
          </mesh>
          <mesh position={[0, -0.16, 0]} material={goldMat}>
            <cylinderGeometry args={[0.055, 0.048, 0.25, 14]} />
          </mesh>
          <group position={[0, -0.29, 0.02]} rotation={[-0.68, 0, 0]}>
            <mesh position={[0, -0.14, 0]} material={goldMat}>
              <cylinderGeometry args={[0.05, 0.042, 0.25, 14]} />
            </mesh>
            {/* Iconic exposed hydraulic elbow piston */}
            <mesh position={[arm.side * 0.058, -0.01, -0.032]} rotation={[0.45, 0, 0]} material={goldTrimMat}>
              <cylinderGeometry args={[0.011, 0.011, 0.19, 6]} />
            </mesh>
            <mesh position={[0, -0.29, 0.01]} material={goldTrimMat}>
              <boxGeometry args={[0.052, 0.085, 0.08]} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Sculpted legs (with classic silver right lower shin!) */}
      {[
        { x: -0.105, ref: leftLegRef, isRight: false },
        { x: 0.105, ref: rightLegRef, isRight: true },
      ].map((leg) => (
        <group key={`c3leg-${leg.x}`} ref={leg.ref} position={[leg.x, 0.74, 0]}>
          <mesh position={[0, -0.19, 0]} material={goldMat}>
            <cylinderGeometry args={[0.072, 0.058, 0.34, 14]} />
          </mesh>
          {/* Detailed mechanical knee cap */}
          <mesh position={[0, -0.37, 0.025]} rotation={[0, 0, Math.PI / 2]} material={goldTrimMat}>
            <cylinderGeometry args={[0.06, 0.06, 0.115, 14]} />
          </mesh>
          <mesh position={[0, -0.56, 0]} material={leg.isRight ? silverLegMat : goldMat}>
            <cylinderGeometry args={[0.056, 0.048, 0.32, 14]} />
          </mesh>
          {/* Rounded golden foot */}
          <mesh position={[0, -0.73, 0.048]} material={goldMat}>
            <boxGeometry args={[0.098, 0.072, 0.21]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function R2D2Model({ phase = 0 }: { phase?: number }) {
  const domeRef = useRef<THREE.Group>(null)
  const ledRef = useRef<THREE.MeshBasicMaterial>(null)

  // Sculpted authentic trapezoidal R2-D2 foot profile (no blocky 4-sided pyramids!)
  const footGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.145, 0)
    shape.lineTo(0.145, 0)
    shape.lineTo(0.088, 0.165)
    shape.lineTo(-0.088, 0.165)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    })
    geo.translate(0, 0, -0.075)
    geo.rotateY(Math.PI / 2)
    return geo
  }, [])

  const mats = useMemo(
    () => ({
      white: new THREE.MeshStandardMaterial({
        color: '#eef1f2',
        emissive: '#192026',
        emissiveIntensity: 0.12,
        roughness: 0.38,
        metalness: 0.22,
      }),
      silver: new THREE.MeshPhysicalMaterial({
        color: '#dce4ea',
        emissive: '#1c242c',
        emissiveIntensity: 0.18,
        metalness: 0.78,
        roughness: 0.2,
        clearcoat: 0.7,
        clearcoatRoughness: 0.12,
      }),
      blue: new THREE.MeshStandardMaterial({
        color: '#1b56ad',
        emissive: '#091f42',
        emissiveIntensity: 0.22,
        roughness: 0.34,
        metalness: 0.42,
      }),
      dark: new THREE.MeshStandardMaterial({ color: '#222a30', roughness: 0.45, metalness: 0.72 }),
      copper: new THREE.MeshStandardMaterial({ color: '#b5743c', roughness: 0.32, metalness: 0.85 }),
    }),
    [],
  )

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    if (domeRef.current) {
      domeRef.current.rotation.y = Math.sin(t * 1.15) * 0.55 + Math.sin(t * 2.7) * 0.15
    }
    if (ledRef.current) {
      const blink = Math.sin(t * 5.2) > -0.2
      ledRef.current.color.set(blink ? '#ff4f5e' : '#5e1a24')
    }
  })

  return (
    <group>
      {/* Tilted cylindrical white durasteel astromech body */}
      <group position={[0, 0.56, 0]} rotation={[-0.14, 0, 0]}>
        <mesh material={mats.white}>
          <cylinderGeometry args={[0.268, 0.268, 0.58, 28]} />
        </mesh>
        {/* Subtle circumferential panel seam rings */}
        {[0.24, -0.08, -0.24].map((ry) => (
          <mesh key={`ring-${ry}`} position={[0, ry, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.dark}>
            <torusGeometry args={[0.269, 0.004, 6, 28]} />
          </mesh>
        ))}
        {/* Beveled lower hull skirt */}
        <mesh position={[0, -0.33, 0]} material={mats.silver}>
          <cylinderGeometry args={[0.26, 0.18, 0.1, 24]} />
        </mesh>

        {/* Iconic cobalt-blue horizontal front utility bars */}
        {[0.185, 0.11].map((y, idx) => (
          <mesh key={`vent-${idx}`} position={[0, y, 0.26]} material={mats.blue}>
            <boxGeometry args={[0.25 - idx * 0.03, 0.036, 0.024]} />
          </mesh>
        ))}

        {/* Dual recessed front heat-sink radiator vents with metallic slats */}
        {[-0.015, -0.125].map((y, idx) => (
          <group key={`sink-${idx}`} position={[0, y, 0.258]}>
            <mesh material={mats.blue}>
              <boxGeometry args={[0.106, 0.094, 0.022]} />
            </mesh>
            <mesh position={[0, 0, 0.008]} material={mats.dark}>
              <boxGeometry args={[0.084, 0.072, 0.014]} />
            </mesh>
            {[-0.02, 0, 0.02].map((sy) => (
              <mesh key={`sl-${sy}`} position={[0, sy, 0.016]} material={mats.silver}>
                <boxGeometry args={[0.072, 0.01, 0.008]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Lower circular blue power-bus port (signature R2-D2 front detail) */}
        <group position={[0, -0.23, 0.26]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.blue}>
            <cylinderGeometry args={[0.044, 0.044, 0.022, 16]} />
          </mesh>
          <mesh position={[0, 0, 0.012]} rotation={[Math.PI / 2, 0, 0]} material={mats.silver}>
            <cylinderGeometry args={[0.022, 0.022, 0.01, 12]} />
          </mesh>
        </group>

        {/* Vertical blue utility arm doors */}
        <mesh position={[-0.135, -0.1, 0.244]} rotation={[0, -0.48, 0]} material={mats.blue}>
          <boxGeometry args={[0.052, 0.21, 0.02]} />
        </mesh>
        <mesh position={[0.135, -0.1, 0.244]} rotation={[0, 0.48, 0]} material={mats.blue}>
          <boxGeometry args={[0.052, 0.21, 0.02]} />
        </mesh>

        {/* Brushed silver rotating dome with rich blue paneling & logic displays */}
        <group ref={domeRef} position={[0, 0.29, 0]}>
          <mesh material={mats.silver}>
            <sphereGeometry args={[0.268, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {/* Top blue crown ring */}
          <mesh position={[0, 0.248, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.blue}>
            <torusGeometry args={[0.088, 0.014, 8, 20]} />
          </mesh>
          {/* Lower blue dome rim & radial blue trapezoid panels */}
          <mesh position={[0, 0.022, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.blue}>
            <torusGeometry args={[0.262, 0.018, 8, 28]} />
          </mesh>
          {[0, 0.65, 1.3, 1.95, 2.6, 3.25, 3.9, 4.55, 5.2, 5.8].map((a) => (
            <mesh key={`dp-${a}`} position={[Math.sin(a) * 0.247, 0.082, Math.cos(a) * 0.247]} rotation={[0, a, 0]} material={mats.blue}>
              <boxGeometry args={[0.068, 0.076, 0.022]} />
            </mesh>
          ))}
          {/* Prominent trapezoidal blue radar eye housing & glossy black lens */}
          <mesh position={[0, 0.15, 0.228]} rotation={[-0.36, 0, 0]} material={mats.blue}>
            <boxGeometry args={[0.098, 0.092, 0.048]} />
          </mesh>
          <mesh position={[0, 0.152, 0.254]} rotation={[Math.PI / 2 - 0.36, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.036, 0.032, 16]} />
            <meshPhysicalMaterial color="#090c10" roughness={0.06} metalness={0.85} clearcoat={1} />
          </mesh>
          {/* Glowing front logic LED displays (left of radar eye, matching reference) */}
          {[-0.088, -0.056].map((lx, idx) => (
            <mesh key={`logic-${idx}`} position={[lx, 0.082, 0.252]} rotation={[0, -0.32, 0]}>
              <boxGeometry args={[0.022, 0.032, 0.014]} />
              <meshBasicMaterial color={idx === 0 ? '#78d8ff' : '#c8f0ff'} toneMapped={false} />
            </mesh>
          ))}
          {/* Glowing red/pink circular status processor indicator */}
          <mesh position={[0.022, 0.068, 0.264]}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshBasicMaterial ref={ledRef} color="#ff4f5e" toneMapped={false} />
          </mesh>
          {/* Silver front holoprojector turret */}
          <mesh position={[0.105, 0.078, 0.244]} rotation={[Math.PI / 2, 0.3, 0]} material={mats.silver}>
            <cylinderGeometry args={[0.028, 0.034, 0.048, 14]} />
          </mesh>
        </group>
      </group>

      {/* Twin side legs with sculpted trapezoidal feet, blue tracks & dual copper cables */}
      {[-0.325, 0.325].map((lx) => (
        <group key={`r2leg-${lx}`} position={[lx, 0, 0]}>
          {/* Shoulder hub & silver axle cap */}
          <mesh position={[0, 0.69, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.white}>
            <cylinderGeometry args={[0.108, 0.108, 0.105, 18]} />
          </mesh>
          <mesh position={[lx < 0 ? -0.054 : 0.054, 0.69, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.silver}>
            <cylinderGeometry args={[0.062, 0.062, 0.015, 14]} />
          </mesh>
          {/* Main leg strut + blue recessed vertical channel */}
          <mesh position={[0, 0.41, 0]} material={mats.white}>
            <boxGeometry args={[0.098, 0.54, 0.145]} />
          </mesh>
          <mesh position={[lx < 0 ? -0.051 : 0.051, 0.41, 0]} material={mats.blue}>
            <boxGeometry args={[0.014, 0.42, 0.062]} />
          </mesh>
          {/* Sculpted beveled trapezoidal foot + dark tread sole */}
          <mesh position={[0, 0.012, 0]} geometry={footGeo} material={mats.white} />
          <mesh position={[0, 0.008, 0]} material={mats.dark}>
            <boxGeometry args={[0.16, 0.016, 0.3]} />
          </mesh>
          {/* Dual copper hydraulic power cables on ankle */}
          {[-0.035, 0.035].map((cz) => (
            <mesh key={`cab-${cz}`} position={[lx < 0 ? 0.058 : -0.058, 0.11, cz + 0.05]} rotation={[0.42, 0, 0]} material={mats.copper}>
              <cylinderGeometry args={[0.01, 0.01, 0.11, 6]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Angled center third rolling leg with sculpted trapezoidal foot */}
      <group position={[0, 0.012, 0.22]}>
        <mesh position={[0, 0.2, -0.055]} rotation={[0.32, 0, 0]} material={mats.silver}>
          <boxGeometry args={[0.082, 0.24, 0.082]} />
        </mesh>
        <mesh position={[0, 0, 0]} scale={[0.85, 0.85, 0.85]} geometry={footGeo} material={mats.white} />
      </group>
    </group>
  )
}

export function DroidDuoWalk() {
  const groupRef = useRef<THREE.Group>(null)
  const [tip, setTip] = useState(false)
  const [hovered, setHovered] = useState(false)
  const tipTimer = useRef(0)
  const progress = useRef(18)
  useCursor(hovered)

  // Clear central sidewalk promenade (z=8.4..9.4, completely clear of lamps/cafes/kiosks)
  const waypoints = useMemo<[number, number][]>(
    () => [
      [-55, 8.4],
      [55, 8.4],
      [55, 9.4],
      [-55, 9.4],
    ],
    [],
  )

  const segments = useMemo(() => {
    const out: { ax: number; az: number; bx: number; bz: number; len: number }[] = []
    let total = 0
    for (let i = 0; i < waypoints.length; i += 1) {
      const [ax, az] = waypoints[i]
      const [bx, bz] = waypoints[(i + 1) % waypoints.length]
      const len = Math.hypot(bx - ax, bz - az)
      out.push({ ax, az, bx, bz, len })
      total += len
    }
    return { out, total }
  }, [waypoints])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1)
    if (tipTimer.current > 0) {
      tipTimer.current = Math.max(0, tipTimer.current - step)
      if (tipTimer.current === 0) setTip(false)
    }

    progress.current = (progress.current + 1.35 * step) % segments.total
    let rem = progress.current
    let x = -55
    let z = 8.6
    let tx = 1
    let tz = 0
    for (const seg of segments.out) {
      if (rem <= seg.len) {
        const t = rem / seg.len
        x = seg.ax + (seg.bx - seg.ax) * t
        z = seg.az + (seg.bz - seg.az) * t
        tx = (seg.bx - seg.ax) / seg.len
        tz = (seg.bz - seg.az) / seg.len
        break
      }
      rem -= seg.len
    }

    if (groupRef.current) {
      groupRef.current.position.set(x, 0.04, z)
      const targetYaw = Math.atan2(tx, tz)
      const diff = Math.atan2(
        Math.sin(targetYaw - groupRef.current.rotation.y),
        Math.cos(targetYaw - groupRef.current.rotation.y),
      )
      groupRef.current.rotation.y += diff * Math.min(1, step * 6)
    }
  })

  return (
    <group
      ref={groupRef}
      position={[-37, 0.04, 8.6]}
      scale={1.15}
      onPointerOver={(event) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        tipTimer.current = 4.2
        setTip(true)
      }}
    >
      {/* C-3PO walking slightly ahead on the left */}
      <group position={[-0.42, 0, 0.12]}>
        <C3POModel phase={0.4} />
      </group>
      {/* R2-D2 rolling right beside C-3PO */}
      <group position={[0.48, 0, -0.1]}>
        <R2D2Model phase={1.1} />
      </group>
      {/* Click hitbox */}
      <mesh position={[0, 1.0, 0]}>
        <sphereGeometry args={[1.4, 10, 10]} />
        <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
      </mesh>
      {tip && (
        <Html position={[0, 2.55, 0]} center zIndexRange={[18, 0]} style={{ pointerEvents: 'none' }}>
          <div className="easter-tip">¡Oh, cielos! R2, espera. — Beep-boop!</div>
        </Html>
      )}
    </group>
  )
}

