export type Project = {
  id: string
  slug: string
  title: string
  summary: string
  description: string
  category: string
  image: string
  technologies: string[]
  liveUrl: string | null
  sourceUrl: string | null
  featured: boolean
  published: boolean
  sortOrder: number
  createdAt: string
  updatedAt: string
}
