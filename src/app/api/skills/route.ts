import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { isProjectInput } from '@/lib/projects'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const includeDrafts = isAuthorizedRequest(request) && new URL(request.url).searchParams.get('includeDrafts') === 'true'
  const skills = await prisma.skill.findMany({ where: includeDrafts ? {} : { published: true }, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] })
  return NextResponse.json({ skills }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: NextRequest) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 }) }
  if (!isProjectInput(body)) return NextResponse.json({ error: 'Skill data must be an object.' }, { status: 400 })
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const category = typeof body.category === 'string' ? body.category.trim() : ''
  const level = typeof body.level === 'string' ? body.level.trim() : ''
  const summary = typeof body.summary === 'string' ? body.summary.trim() : ''
  if (!name || !category || !level || !summary) return NextResponse.json({ error: 'Name, group, level, and overview are required.' }, { status: 400 })
  if (name.length > 80 || category.length > 60 || level.length > 60 || summary.length > 240) return NextResponse.json({ error: 'A skill field is too long.' }, { status: 400 })
  try {
    const skill = await prisma.skill.create({ data: { name, category, level, summary, sortOrder: Number.isInteger(body.sortOrder) ? Number(body.sortOrder) : 0, published: body.published !== false } })
    return NextResponse.json({ skill }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Could not create skill. The name may already exist.' }, { status: 409 })
  }
}
