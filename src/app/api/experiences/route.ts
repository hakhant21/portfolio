import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { isProjectInput, slugify } from '@/lib/projects'
import { toExperienceRecord } from '@/lib/portfolio-data'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const includeDrafts = isAuthorizedRequest(request) && new URL(request.url).searchParams.get('includeDrafts') === 'true'
  const experiences = await prisma.experience.findMany({ where: includeDrafts ? {} : { published: true }, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] })
  return NextResponse.json({ experiences: experiences.map(toExperienceRecord) }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 }) }
  if (!isProjectInput(body)) return NextResponse.json({ error: 'Experience data must be an object.' }, { status: 400 })
  const role = typeof body.role === 'string' ? body.role.trim() : ''
  const company = typeof body.company === 'string' ? body.company.trim() : ''
  const period = typeof body.period === 'string' ? body.period.trim() : ''
  const summary = typeof body.summary === 'string' ? body.summary.trim() : ''
  const highlights = Array.isArray(body.highlights) ? body.highlights.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean) : []
  const skills = Array.isArray(body.skills) ? body.skills.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean) : []
  if (!role || !company || !period || !summary) return NextResponse.json({ error: 'Role, company, period, and overview are required.' }, { status: 400 })
  if (role.length > 120 || company.length > 120 || period.length > 80 || summary.length > 500) return NextResponse.json({ error: 'An experience field is too long.' }, { status: 400 })
  const slug = slugify(typeof body.slug === 'string' && body.slug ? body.slug : `${company}-${role}`)
  try {
    const experience = await prisma.experience.create({ data: { slug, role, company, period, summary, highlights: JSON.stringify(highlights), skills: JSON.stringify(skills), current: body.current === true, published: body.published !== false, sortOrder: Number.isInteger(body.sortOrder) ? Number(body.sortOrder) : 0 } })
    return NextResponse.json({ experience: toExperienceRecord(experience) }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Could not create experience. Check for a duplicate entry.' }, { status: 409 })
  }
}
