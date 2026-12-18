import type { Project } from '@prisma/client'

export type ProjectRecord = Omit<Project, 'technologies'> & {
  technologies: string[]
}

export function toProjectRecord(project: Project): ProjectRecord {
  let technologies: string[] = []
  try {
    const parsed: unknown = JSON.parse(project.technologies)
    if (Array.isArray(parsed)) technologies = parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    technologies = []
  }
  return { ...project, technologies }
}

export function isProjectInput(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
