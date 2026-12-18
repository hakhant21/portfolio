'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { FiArrowRight } from 'react-icons/fi'
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
import { Vector3, type Group, type Mesh, type PerspectiveCamera } from 'three'
import helvetikerFont from 'three/examples/fonts/helvetiker_regular.typeface.json'
import type { Experience, Skill } from '@/types/portfolio'

const palette = ['#89f0d7', '#ff967d', '#a8bbff', '#ffd48c', '#d2a8ff']
const skillLabelFont = new FontLoader().parse(helvetikerFont)

type PositionedSkill = { skill: Skill; position: [number, number, number]; color: string }
type Edge = { from: string; to: string; experience: string }

function hashed(value: string) {
  return [...value].reduce((total, char) => total + char.charCodeAt(0), 0)
}

function buildPositions(skills: Skill[]): PositionedSkill[] {
  const categories = [...new Set(skills.map((skill) => skill.category))]
  const columns = [-2.7, -.9, .9, 2.7]
  const rowCount = Math.ceil(skills.length / columns.length)
  return skills.map((skill, index) => {
    const groupIndex = categories.indexOf(skill.category)
    const row = Math.floor(index / columns.length)
    const column = index % columns.length
    const seed = hashed(skill.name)
    const rowY = ((rowCount - 1) / 2 - row) * 1.42
    return {
      skill,
      position: [columns[column], rowY, ((seed % 5) - 2) * .08],
      color: palette[groupIndex % palette.length],
    }
  })
}

function buildEdges(experiences: Experience[], skills: Skill[]): Edge[] {
  const known = new Set(skills.map((skill) => skill.name.toLowerCase()))
  const pairs = new Map<string, Edge>()
  for (const experience of experiences) {
    const names = experience.skills.filter((name) => known.has(name.toLowerCase()))
    for (let i = 0; i < names.length; i++) {
      for (let j = i + 1; j < names.length; j++) {
        const [from, to] = [names[i], names[j]].sort((a, b) => a.localeCompare(b))
        const key = `${from.toLowerCase()}|${to.toLowerCase()}`
        if (!pairs.has(key)) pairs.set(key, { from, to, experience: experience.company })
      }
    }
  }
  return [...pairs.values()]
}

function MovingPacket({ from, to, index, active, reducedMotion }: { from: [number, number, number]; to: [number, number, number]; index: number; active: boolean; reducedMotion: boolean }) {
  const ref = useRef<Mesh>(null)
  useFrame(({ clock }) => {
    if (reducedMotion || !ref.current) return
    const progress = (clock.elapsedTime * .13 + index * .173) % 1
    ref.current.position.lerpVectors(new Vector3(...from), new Vector3(...to), progress)
  })
  return <mesh ref={ref} position={from} scale={active ? 1.25 : 1}><sphereGeometry args={[.035, 10, 10]} /><meshBasicMaterial color={active ? '#ffffff' : '#b5fff0'} /></mesh>
}

function NetworkNode({ item, selected, onSelect, reducedMotion }: { item: PositionedSkill; selected: boolean; onSelect: (skill: Skill) => void; reducedMotion: boolean }) {
  const ref = useRef<Mesh>(null)
  const labelGeometry = useMemo(() => {
    const geometry = new TextGeometry(item.skill.name, { font: skillLabelFont, size: .13, depth: .004, curveSegments: 2 })
    geometry.computeBoundingBox()
    if (geometry.boundingBox) geometry.translate(-(geometry.boundingBox.max.x - geometry.boundingBox.min.x) / 2, 0, 0)
    return geometry
  }, [item.skill.name])
  useFrame(({ clock }) => {
    if (!ref.current) return
    const pulse = reducedMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 1.8 + hashed(item.skill.name)) * .07
    ref.current.scale.setScalar(pulse * (selected ? 1.35 : 1))
  })
  return (
    <group position={item.position}>
      <mesh ref={ref} onPointerOver={(event) => { event.stopPropagation(); onSelect(item.skill) }} onClick={(event) => { event.stopPropagation(); onSelect(item.skill) }}>
        <icosahedronGeometry args={[selected ? .13 : .095, 2]} />
        <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={selected ? 1.25 : .45} roughness={.3} metalness={.18} />
      </mesh>
      <mesh geometry={labelGeometry} position={[0, .22, .02]} raycast={() => null}>
        <meshBasicMaterial color={selected ? '#ffffff' : '#e5f4ed'} transparent opacity={.96} depthWrite={false} />
      </mesh>
    </group>
  )
}

function FitGraphCamera({ rowCount }: { rowCount: number }) {
  const { camera, size } = useThree()
  useEffect(() => {
    const perspective = camera as PerspectiveCamera
    const verticalFov = perspective.fov * Math.PI / 180
    const tangent = Math.tan(verticalFov / 2)
    const aspect = size.width / size.height
    const graphWidth = 6.9
    const graphHeight = Math.max(2.8, (rowCount - 1) * 1.42 + .65)
    perspective.position.z = Math.max(9.5, graphWidth / (2 * tangent * aspect), graphHeight / (2 * tangent))
    perspective.updateProjectionMatrix()
  }, [camera, rowCount, size.height, size.width])
  return null
}

function Graph({ items, edges, selected, onSelect, reducedMotion }: { items: PositionedSkill[]; edges: Edge[]; selected: Skill | null; onSelect: (skill: Skill) => void; reducedMotion: boolean }) {
  const graph = useRef<Group>(null)
  const byName = useMemo(() => new Map(items.map((item) => [item.skill.name.toLowerCase(), item])), [items])
  useFrame(({ pointer, clock }) => {
    if (reducedMotion || !graph.current) return
    graph.current.rotation.y += (pointer.x * .12 - graph.current.rotation.y) * .015
    graph.current.rotation.x += (-pointer.y * .07 - graph.current.rotation.x) * .015
    graph.current.position.y = Math.sin(clock.elapsedTime * .28) * .025
  })
  return (
    <group ref={graph}>
      {edges.map((edge, index) => {
        const from = byName.get(edge.from.toLowerCase())
        const to = byName.get(edge.to.toLowerCase())
        if (!from || !to) return null
        const highlighted = selected && (selected.name === edge.from || selected.name === edge.to)
        return <group key={`${edge.from}-${edge.to}`}><Line points={[from.position, to.position]} color={highlighted ? '#c8fff3' : '#739391'} lineWidth={highlighted ? 1.35 : .65} transparent opacity={highlighted ? .78 : .27} /><MovingPacket from={from.position} to={to.position} index={index} active={Boolean(highlighted)} reducedMotion={reducedMotion} /></group>
      })}
      {items.map((item) => <NetworkNode key={item.skill.id} item={item} selected={selected?.id === item.skill.id} onSelect={onSelect} reducedMotion={reducedMotion} />)}
    </group>
  )
}

export default function SkillNetwork({ skills, experiences }: { skills: Skill[]; experiences: Experience[] }) {
  const items = useMemo(() => buildPositions(skills), [skills])
  const edges = useMemo(() => buildEdges(experiences, skills), [experiences, skills])
  const [selected, setSelected] = useState<Skill | null>(null)
  const [manuallySelected, setManuallySelected] = useState(false)
  const [hasSkillOverflow, setHasSkillOverflow] = useState(false)
  const skillListRef = useRef<HTMLDivElement>(null)
  const prefersReducedMotion = useReducedMotion() ?? false
  const related = selected ? experiences.filter((experience) => experience.skills.some((name) => name.toLowerCase() === selected.name.toLowerCase())) : []

  useEffect(() => {
    const list = skillListRef.current
    if (!list) return
    const measureOverflow = () => setHasSkillOverflow(list.scrollWidth > list.clientWidth + 2)
    measureOverflow()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measureOverflow)
      return () => window.removeEventListener('resize', measureOverflow)
    }
    const observer = new ResizeObserver(measureOverflow)
    observer.observe(list)
    return () => observer.disconnect()
  }, [skills.length])

  useEffect(() => {
    if (prefersReducedMotion || manuallySelected || skills.length === 0) return
    let index = -1
    const timer = window.setInterval(() => {
      index = (index + 1) % skills.length
      setSelected(skills[index])
    }, 3000)
    return () => window.clearInterval(timer)
  }, [manuallySelected, prefersReducedMotion, skills])

  const selectManually = (skill: Skill) => {
    setManuallySelected(true)
    setSelected(skill)
  }

  if (!skills.length) return <p className="network-empty">Add skills and experience with Prisma Studio to build this network.</p>

  return (
    <div className="network-layout">
      <div className="network-visual" aria-label="Interactive 3D skill network. Select a skill to see connected experience.">
        <Canvas frameloop={prefersReducedMotion ? 'demand' : 'always'} camera={{ position: [0, 0, 9.5], fov: 34 }} dpr={[1, 1.5]} gl={{ alpha: true, antialias: true }}>
          <FitGraphCamera rowCount={Math.ceil(skills.length / 4)} />
          <ambientLight intensity={1.6} /><pointLight position={[0, 2, 5]} intensity={16} color="#b4fff0" /><pointLight position={[-3, -2, 1]} intensity={8} color="#ff987e" />
          <Graph items={items} edges={edges} selected={selected} onSelect={selectManually} reducedMotion={prefersReducedMotion} />
        </Canvas>
        <span className="network-caption">Auto-selects every 3 seconds · Choose a skill to pause</span>
      </div>
      <aside className="network-inspector" aria-live={manuallySelected ? 'polite' : 'off'}>
        <p className="eyebrow">A living toolkit</p>
        <h3>{selected?.name ?? 'Skills, in context.'}</h3>
        <p className="inspector-description">{selected?.summary ?? 'Each connection is drawn from skills used together in my experience—not a decorative orbit.'}</p>
        {selected && <><span className="skill-level">{selected.category} / {selected.level}</span><div className="inspector-work">{related.length ? related.map((experience) => <div key={experience.id}><small>{experience.period}</small><strong>{experience.role}</strong><span>{experience.company}</span></div>) : <span>No experience entry is linked yet.</span>}</div></>}
        <div className="network-key">{[...new Set(skills.map((skill) => skill.category))].map((category, index) => <span key={category}><i style={{ backgroundColor: palette[index % palette.length] }} />{category}</span>)}</div>
      </aside>
      <div className="skill-selector">
        <div className="skill-selector-heading"><span>Choose a skill</span>{hasSkillOverflow && <span className="skill-scroll-cue">Scroll for more <FiArrowRight /></span>}</div>
        <div ref={skillListRef} className="skill-access-list" role="group" aria-label="Choose a skill" tabIndex={0}>{skills.map((skill) => <button key={skill.id} type="button" className={selected?.id === skill.id ? 'active' : ''} onClick={() => selectManually(skill)}>{skill.name}</button>)}</div>
      </div>
    </div>
  )
}
