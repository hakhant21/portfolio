'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { Vector3, type Group, type Mesh, type PerspectiveCamera } from 'three'
import helvetikerFont from 'three/examples/fonts/helvetiker_regular.typeface.json'

const font = new FontLoader().parse(helvetikerFont)
type Point3 = [number, number, number]

function Label({ text, position, color = '#d9e8e2', size = .12 }: { text: string; position: Point3; color?: string; size?: number }) {
  const geometry = useMemo(() => {
    const shape = new TextGeometry(text, { font, size, depth: .003, curveSegments: 2 })
    shape.computeBoundingBox()
    if (shape.boundingBox) shape.translate(-(shape.boundingBox.max.x - shape.boundingBox.min.x) / 2, 0, 0)
    return shape
  }, [text, size])
  return <mesh position={position} geometry={geometry} raycast={() => null}><meshBasicMaterial color={color} /></mesh>
}

function Signal({ from, to, phase, reducedMotion }: { from: Point3; to: Point3; phase: number; reducedMotion: boolean }) {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    if (reducedMotion || !ref.current) return
    const t = (clock.elapsedTime * .22 + phase) % 1
    ref.current.position.lerpVectors(new Vector3(...from), new Vector3(...to), t)
  })
  return <mesh ref={ref} position={from}><sphereGeometry args={[.045, 16, 16]} /><meshBasicMaterial color="#baffed" /></mesh>
}

function CodePanel() {
  const rows = [
    { y: .49, width: 1.28, x: -1.17, color: '#91baff' },
    { y: .21, width: .68, x: -.87, color: '#ff987e' },
    { y: -.07, width: 1.62, x: -.99, color: '#9debd6' },
    { y: -.35, width: 1.02, x: -.68, color: '#d3b2ff' },
    { y: -.63, width: 1.38, x: -.85, color: '#9debd6' },
  ]
  return (
    <group position={[-2.62, .08, 0]}>
      <mesh><boxGeometry args={[2.8, 2.23, .14]} /><meshStandardMaterial color="#10212a" roughness={.6} /></mesh>
      <mesh position={[0, .91, .08]}><boxGeometry args={[2.8, .4, .04]} /><meshBasicMaterial color="#1a3038" /></mesh>
      <mesh position={[-1.12, .91, .12]}><sphereGeometry args={[.045, 16, 16]} /><meshBasicMaterial color="#ff9076" /></mesh>
      <mesh position={[-.94, .91, .12]}><sphereGeometry args={[.045, 16, 16]} /><meshBasicMaterial color="#f0c873" /></mesh>
      <mesh position={[-.76, .91, .12]}><sphereGeometry args={[.045, 16, 16]} /><meshBasicMaterial color="#a4ead9" /></mesh>
      <Label text="deployment.ts" position={[.46, .87, .12]} color="#c6d6d1" size={.095} />
      {rows.map((row, index) => <group key={row.y}>
        <Label text={String(index + 1).padStart(2, '0')} position={[-1.17, row.y, .1]} color="#748e90" size={.075} />
        <mesh position={[row.x + row.width / 2, row.y + .025, .1]}><boxGeometry args={[row.width, .045, .012]} /><meshBasicMaterial color={row.color} transparent opacity={.88} /></mesh>
      </group>)}
      <Label text="Source code" position={[0, -1.37, .1]} color="#c6d6d1" size={.105} />
    </group>
  )
}

function ApiNode() {
  return <group position={[-.13, .92, .05]}>
    <mesh rotation={[0, 0, Math.PI / 4]}><octahedronGeometry args={[.39, 0]} /><meshStandardMaterial color="#92b9ff" emissive="#416cc4" emissiveIntensity={.5} roughness={.3} metalness={.24} /></mesh>
    <mesh position={[0, 0, .37]}><circleGeometry args={[.12, 6]} /><meshBasicMaterial color="#0d1924" /></mesh>
    <Label text="API" position={[0, -.62, .05]} color="#dbe8ff" size={.12} />
  </group>
}

function ContainerNode() {
  return <group position={[1.47, -.46, .05]}>
    <mesh><boxGeometry args={[.72, .82, .58]} /><meshStandardMaterial color="#ff9a7e" emissive="#8d4435" emissiveIntensity={.34} roughness={.38} metalness={.23} /></mesh>
    {[-.22, 0, .22].map((x) => <mesh key={x} position={[x, 0, .3]}><boxGeometry args={[.025, .54, .02]} /><meshBasicMaterial color="#5e322f" /></mesh>)}
    <mesh position={[0, -.43, 0]}><boxGeometry args={[.76, .04, .62]} /><meshBasicMaterial color="#fac0a8" /></mesh>
    <Label text="CONTAINER" position={[0, -.95, .06]} color="#ffe2d6" size={.095} />
  </group>
}

function DeployNode() {
  return <group position={[3.08, .46, .08]}>
    <mesh position={[-.18, -.03, 0]}><sphereGeometry args={[.28, 24, 20]} /><meshStandardMaterial color="#a4ead9" emissive="#3b9c84" emissiveIntensity={.46} roughness={.27} metalness={.18} /></mesh>
    <mesh position={[.15, -.03, 0]}><sphereGeometry args={[.34, 24, 20]} /><meshStandardMaterial color="#a4ead9" emissive="#3b9c84" emissiveIntensity={.46} roughness={.27} metalness={.18} /></mesh>
    <mesh position={[0, -.2, 0]}><boxGeometry args={[.73, .22, .45]} /><meshStandardMaterial color="#8fdac8" emissive="#3b9c84" emissiveIntensity={.42} roughness={.3} /></mesh>
    <Label text="DEPLOY" position={[0, -.72, .05]} color="#d9fff3" size={.11} />
  </group>
}

function FitCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const perspective = camera as PerspectiveCamera
    perspective.position.z = size.width / size.height < 1.2 ? 11.8 : 8.7
    perspective.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

function Pipeline({ reducedMotion }: { reducedMotion: boolean }) {
  const root = useRef<Group>(null)
  useFrame(({ pointer }) => {
    if (!root.current || reducedMotion) return
    root.current.rotation.y += (pointer.x * .09 - root.current.rotation.y) * .018
    root.current.rotation.x += (-pointer.y * .05 - root.current.rotation.x) * .018
  })
  const paths: [Point3, Point3][] = [
    [[-1.18, .1, .08], [-.46, .67, .06]],
    [[.2, .61, .06], [1.1, -.2, .08]],
    [[1.86, -.24, .08], [2.74, .28, .08]],
  ]
  return <group ref={root}>
    <CodePanel />
    {paths.map(([from, to], index) => <group key={index}><Line points={[from, to]} color={index === 1 ? '#ff9a7e' : '#a4ead9'} lineWidth={1.2} transparent opacity={.55} /><Signal from={from} to={to} phase={index * .29} reducedMotion={reducedMotion} /></group>)}
    <ApiNode /><ContainerNode /><DeployNode />
  </group>
}

export default function DeployScene() {
  const reducedMotion = useReducedMotion() ?? false
  return (
    <div className="deploy-scene" aria-hidden="true">
      <Canvas frameloop={reducedMotion ? 'demand' : 'always'} camera={{ position: [0, 0, 8.7], fov: 42 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
        <FitCamera />
        <ambientLight intensity={1.7} />
        <pointLight position={[-2, 3, 5]} intensity={15} color="#a4ead9" />
        <pointLight position={[3, -1, 2]} intensity={8} color="#ff9076" />
        <Pipeline reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  )
}
