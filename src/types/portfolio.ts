export type Skill = {
  id: string
  name: string
  category: string
  level: string
  summary: string
  sortOrder: number
  published: boolean
}

export type Experience = {
  id: string
  slug: string
  role: string
  company: string
  period: string
  summary: string
  highlights: string[]
  skills: string[]
  current: boolean
  published: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export type PortfolioData = {
  skills: Skill[]
  experiences: Experience[]
}
