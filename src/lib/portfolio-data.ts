import type { Experience, Skill } from '@prisma/client'

function parseList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function toSkillRecord(skill: Skill) {
  return skill
}

export function toExperienceRecord(experience: Experience) {
  const { highlights, skills, ...record } = experience
  return { ...record, highlights: parseList(highlights), skills: parseList(skills) }
}
