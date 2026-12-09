import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, CameraControls } from '@react-three/drei'
import { City } from './City'
import { Landmarks } from './Landmarks'
import { Annotations } from './Annotations'
import { Clouds } from './Clouds'
import { Overlays } from './Overlays'
import type { LayerId, Selection, Vec3, ZoneId } from '../../data/project'

export interface CameraView {
  pos: Vec3
  target: Vec3
}

function CameraRig({ view, nonce }: { view: CameraView; nonce: number }) {
  const controls = useRef<CameraControls>(null)
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => {
    const instance = controls.current
    if (!instance) return
    void instance.setLookAt(
      view.pos[0],
      view.pos[1],
      view.pos[2],
      view.target[0],
      view.target[1],
      view.target[2],
      !reducedMotion,
    )
  }, [view, nonce, reducedMotion])

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={14}
      maxDistance={900}
      minPolarAngle={0.12}
      maxPolarAngle={1.48}
      smoothTime={0.7}
      dollySpeed={0.45}
      truckSpeed={0.7}
      draggingSmoothTime={0.14}
    />
  )
}

function Motes() {
  const group = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const array = new Float32Array(260 * 3)
    for (let i = 0; i < 260; i += 1) {
      array[i * 3] = (Math.random() - 0.5) * 470
      array[i * 3 + 1] = 2 + Math.random() * 46
      array[i * 3 + 2] = (Math.random() - 0.5) * 290
    }
    return array
  }, [])

  useFrame(({ clock }) => {
    if (!group.current) return
    group.current.rotation.y = clock.elapsedTime * 0.004
  })

  return (
    <points ref={group}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#93aeb8"
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.32}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  )
}

function Exposure({ day }: { day: boolean }) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)

  useEffect(() => {
    gl.toneMappingExposure = day ? 1.04 : 1.15
  }, [gl, day])

  // Procedural equirectangular PBR environment map for realistic metallic & glass reflections
  useEffect(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 256
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height)
    if (day) {
      grad.addColorStop(0, '#3e7eb0')
      grad.addColorStop(0.42, '#b9d8e4')
      grad.addColorStop(0.5, '#f4efe2')
      grad.addColorStop(0.56, '#7b8c92')
      grad.addColorStop(1, '#313d42')
    } else {
      grad.addColorStop(0, '#040a14')
      grad.addColorStop(0.4, '#0c1f30')
      grad.addColorStop(0.5, '#1d3a4e')
      grad.addColorStop(0.58, '#13222d')
      grad.addColorStop(1, '#05090d')
    }
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Key sun/moon specular lobe in the reflection map
    const sunX = day ? 380 : 350
    const sunY = day ? 66 : 74
    const sunRadius = day ? 58 : 42
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, sunRadius)
    if (day) {
      sunGrad.addColorStop(0, 'rgba(255, 250, 234, 1)')
      sunGrad.addColorStop(0.35, 'rgba(255, 240, 210, 0.55)')
      sunGrad.addColorStop(1, 'rgba(255, 240, 210, 0)')
    } else {
      sunGrad.addColorStop(0, 'rgba(210, 236, 255, 0.9)')
      sunGrad.addColorStop(0.4, 'rgba(130, 185, 230, 0.35)')
      sunGrad.addColorStop(1, 'rgba(80, 130, 180, 0)')
    }
    ctx.fillStyle = sunGrad
    ctx.fillRect(sunX - sunRadius, sunY - sunRadius, sunRadius * 2, sunRadius * 2)

    // Subtle city-horizon reflection bounce lights at night
    if (!day) {
      const bands = [
        { x: 96, color: 'rgba(242, 201, 123, 0.28)' },
        { x: 256, color: 'rgba(121, 227, 242, 0.34)' },
        { x: 416, color: 'rgba(176, 160, 255, 0.3)' },
      ]
      for (const b of bands) {
        const g = ctx.createRadialGradient(b.x, 140, 4, b.x, 140, 68)
        g.addColorStop(0, b.color)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(b.x - 68, 72, 136, 136)
      }
    }

    const eqTex = new THREE.CanvasTexture(canvas)
    eqTex.mapping = THREE.EquirectangularReflectionMapping
    eqTex.colorSpace = THREE.SRGBColorSpace

    const pmrem = new THREE.PMREMGenerator(gl)
    pmrem.compileEquirectangularShader()
    const envRT = pmrem.fromEquirectangular(eqTex)

    scene.environment = envRT.texture
    scene.environmentIntensity = day ? 0.72 : 0.85

    return () => {
      scene.environment = null
      envRT.dispose()
      eqTex.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, day])

  return null
}

function StarField() {
  const { positions, colors } = useMemo(() => {
    const count = 900
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#d8ecff'),
      new THREE.Color('#ffe8cc'),
      new THREE.Color('#b8d6ff'),
    ]
    let seed = 918273
    const next = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }
    for (let i = 0; i < count; i += 1) {
      const theta = next() * Math.PI * 2
      const phi = Math.acos(0.14 + next() * 0.86)
      const r = 1280 + next() * 110
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.cos(phi)
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      const c = palette[Math.floor(next() * palette.length)]
      const b = 0.55 + next() * 0.45
      col[i * 3] = c.r * b
      col[i * 3 + 1] = c.g * b
      col[i * 3 + 2] = c.b * b
    }
    return { positions: pos, colors: col }
  }, [])

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={2.8}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.78}
        depthWrite={false}
        fog={false}
        toneMapped={false}
      />
    </points>
  )
}

function SkyDome({ day }: { day: boolean }) {
  const geometry = useMemo(() => {
    const sphere = new THREE.SphereGeometry(1450, 40, 24)
    const position = sphere.getAttribute('position')
    const colors = new Float32Array(position.count * 3)
    const top = new THREE.Color(day ? '#5f9bc4' : '#010308')
    const horizon = new THREE.Color(day ? '#d7e7e9' : '#0a1824')
    const bottom = new THREE.Color(day ? '#6c7f85' : '#020509')
    const color = new THREE.Color()
    for (let i = 0; i < position.count; i += 1) {
      const y = position.getY(i) / 1450
      if (y >= 0) {
        color.copy(horizon).lerp(top, Math.min(1, Math.pow(y, 0.62) * 1.35))
      } else {
        color.copy(horizon).lerp(bottom, Math.min(1, Math.abs(y) * 3.2))
      }
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    sphere.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return sphere
  }, [day])

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <meshBasicMaterial vertexColors side={THREE.BackSide} depthWrite={false} toneMapped={false} fog={false} />
    </mesh>
  )
}

function Atmosphere({ day }: { day: boolean }) {
  if (day) {
    return (
      <>
        <color attach="background" args={['#a9c0c9']} />
        <fog attach="fog" args={['#c3d6dc', 720, 1750]} />
        <ambientLight intensity={0.42} color="#f6faf8" />
        <hemisphereLight args={['#eef5f6', '#6c7d81', 0.68]} />
        <SunLight />
        <directionalLight position={[-90, 55, -70]} intensity={0.95} color="#cfe6ff" />
        <pointLight position={[-14, 12, -24]} intensity={16} distance={32} decay={2} color="#5fd8ff" />
        <pointLight position={[160, 15, -30]} intensity={14} distance={30} decay={2} color="#9080ff" />
      </>
    )
  }

  return (
    <>
      <color attach="background" args={['#05080d']} />
      <fog attach="fog" args={['#060b12', 420, 1320]} />
      <ambientLight intensity={0.48} color="#aec8d8" />
      <hemisphereLight args={['#44697a', '#060a0e', 0.92]} />
      <directionalLight
        position={[75, 118, 86]}
        intensity={2.45}
        color="#d7e9fa"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-280}
        shadow-camera-right={280}
        shadow-camera-top={220}
        shadow-camera-bottom={-220}
        shadow-camera-near={20}
        shadow-camera-far={480}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-68, 42, -56]} intensity={0.75} color="#7d95ff" />
      <pointLight position={[-14, 12, -24]} intensity={32} distance={32} decay={2} color="#5fd8ff" />
      <pointLight position={[160, 15, -30]} intensity={26} distance={32} decay={2} color="#9080ff" />
      <pointLight position={[-155, 38, 55]} intensity={150} distance={160} decay={2} color="#ffcf9b" />
      <pointLight position={[-155, 38, -85]} intensity={130} distance={150} decay={2} color="#ffd9b0" />
      <pointLight position={[180, 38, 55]} intensity={140} distance={160} decay={2} color="#b4a8ff" />
      <pointLight position={[180, 38, -85]} intensity={120} distance={150} decay={2} color="#a9b8ff" />
      {[-12, 60].map((x) => (
        <pointLight key={x} position={[x, 5.6, x < 0 ? 9 : -9]} intensity={14} distance={22} decay={2} color="#ffd9a8" />
      ))}
    </>
  )
}

function SunLight() {
  const light = useRef<THREE.DirectionalLight>(null)
  const last = useRef(-1)
  useFrame(({ clock }) => {
    const instance = light.current
    if (!instance) return
    if (clock.elapsedTime - last.current < 0.22) return
    last.current = clock.elapsedTime
    const angle = clock.elapsedTime * 0.018
    instance.position.set(
      Math.cos(angle) * 190,
      128 + Math.sin(angle * 1.4) * 14,
      90 + Math.sin(angle) * 58,
    )
  })

  return (
    <directionalLight
      ref={light}
      position={[110, 140, 90]}
      intensity={3.1}
      color="#fff2da"
      castShadow
      shadow-mapSize={[4096, 4096]}
      shadow-camera-left={-300}
      shadow-camera-right={300}
      shadow-camera-top={260}
      shadow-camera-bottom={-260}
      shadow-camera-near={20}
      shadow-camera-far={520}
      shadow-bias={-0.0006}
    />
  )
}

export function AtlasCanvas({
  view,
  nonce,
  onSelect,
  onReady,
  showZoneLabels,
  showCloudLabels,
  day,
  activeZone,
  showDocPoints,
  docLayers,
}: {
  view: CameraView
  nonce: number
  onSelect: (selection: Selection) => void
  onReady: () => void
  showZoneLabels: boolean
  showCloudLabels: boolean
  day: boolean
  activeZone: ZoneId | null
  showDocPoints: boolean
  docLayers: Record<LayerId, boolean>
}) {
  return (
    <div className="canvas-host" aria-label="Modelo 3D interactivo de ControlCity">
      <Canvas
        camera={{ position: [0, 300, 560], fov: 36, near: 0.8, far: 4000 }}
        dpr={[1, 1.5]}
        shadows
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        fallback={
          <div className="webgl-fallback">
            <strong>No se pudo iniciar el modelo 3D</strong>
            <span>Activa la aceleración por hardware de tu navegador y recarga la página.</span>
          </div>
        }
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.1
          onReady()
        }}
      >
        <Atmosphere day={day} />
        <SkyDome day={day} />
        {!day && <StarField />}
        <Exposure day={day} />
        <CameraRig view={view} nonce={nonce} />
        <AdaptiveDpr />
        <City day={day} />
        <Landmarks onSelect={onSelect} />
        <Clouds onSelect={onSelect} showAnnotations={showCloudLabels} />
        <Annotations activeZone={activeZone} visible={showDocPoints} layers={docLayers} onSelect={onSelect} />
        <Overlays onSelect={onSelect} showAnnotations={showZoneLabels} />
        {!day && <Motes />}
      </Canvas>
    </div>
  )
}
