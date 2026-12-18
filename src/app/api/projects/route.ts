import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { isProjectInput, slugify, toProjectRecord } from '@/lib/projects'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q')?.trim() ?? ''
    const category = searchParams.get('category')?.trim()
    const technology = searchParams.get('technology')?.trim()
    const canSeeDrafts = isAuthorizedRequest(request) && searchParams.get('includeDrafts') === 'true'
    const records = await prisma.project.findMany({
      where: {
        ...(canSeeDrafts ? {} : { published: true }),
        ...(category && category !== 'All' ? { category } : {}),
        ...(q ? {
          OR: [
            { title: { contains: q } },
            { summary: { contains: q } },
            { description: { contains: q } },
            { category: { contains: q } },
          ],
        } : {}),
      },
      orderBy: [{ featured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    })
    const projects = records.map(toProjectRecord).filter((project) => !technology || technology === 'All' || project.technologies.includes(technology))
    return NextResponse.json({ projects, total: projects.length })
  } catch (error) {
    console.error('GET /api/projects failed:', error)
    return NextResponse.json({ error: 'Could not load projects. Check the database setup.' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 }) }
  if (!isProjectInput(body)) return NextResponse.json({ error: 'Project data must be an object.' }, { status: 400 })

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  const summary = typeof body.summary === 'string' ? body.summary.trim() : ''
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  const category = typeof body.category === 'string' ? body.category.trim() : ''
  const image = typeof body.image === 'string' ? body.image.trim() : ''
  const technologies = Array.isArray(body.technologies) ? body.technologies.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean) : []

  if (!title || !summary || !description || !category || !image) {
    return NextResponse.json({ error: 'Title, summary, description, category, and image are required.' }, { status: 400 })
  }
  if (title.length > 120 || summary.length > 220 || description.length > 4000 || category.length > 80 || image.length > 500) {
    return NextResponse.json({ error: 'One or more project fields exceed the allowed length.' }, { status: 400 })
  }

  const slug = typeof body.slug === 'string' && body.slug.trim() ? slugify(body.slug) : slugify(title)
  if (!slug) return NextResponse.json({ error: 'A valid project slug is required.' }, { status: 400 })
  try {
    const project = await prisma.project.create({
      data: {
        slug, title, summary, description, category, image,
        technologies: JSON.stringify(technologies),
        featured: body.featured === true,
        published: body.published !== false,
        sortOrder: Number.isInteger(body.sortOrder) ? Number(body.sortOrder) : 0,
        liveUrl: typeof body.liveUrl === 'string' && body.liveUrl.trim() ? body.liveUrl.trim() : null,
        sourceUrl: typeof body.sourceUrl === 'string' && body.sourceUrl.trim() ? body.sourceUrl.trim() : null,
      },
    })
    return NextResponse.json({ project: toProjectRecord(project) }, { status: 201 })
  } catch (error) {
    console.error('POST /api/projects failed:', error)
    return NextResponse.json({ error: 'Could not create project. The slug may already be in use.' }, { status: 409 })
  }
}
