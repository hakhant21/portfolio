import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { slugify } from '@/lib/projects'
import { toExperienceRecord } from '@/lib/portfolio-data'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 }) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Experience data must be an object.' }, { status: 400 })
  const values = body as Record<string, unknown>
  const data: Record<string, unknown> = {}
  for (const field of ['role', 'company', 'period', 'summary'] as const) {
    if (field in values) {
      if (typeof values[field] !== 'string' || !values[field].trim()) return NextResponse.json({ error: `${field} is required.` }, { status: 400 })
      data[field] = values[field].trim()
    }
  }
  if ('slug' in values && typeof values.slug === 'string') data.slug = slugify(values.slug)
  for (const field of ['highlights', 'skills'] as const) {
    if (field in values) {
      if (!Array.isArray(values[field]) || !values[field].every((item) => typeof item === 'string')) return NextResponse.json({ error: `${field} must be a list of strings.` }, { status: 400 })
      data[field] = JSON.stringify(values[field].map((item) => item.trim()).filter(Boolean))
    }
  }
  for (const field of ['current', 'published'] as const) {
    if (field in values) {
      if (typeof values[field] !== 'boolean') return NextResponse.json({ error: `${field} must be a boolean.` }, { status: 400 })
      data[field] = values[field]
    }
  }
  if ('sortOrder' in values) {
    if (!Number.isInteger(values.sortOrder)) return NextResponse.json({ error: 'sortOrder must be an integer.' }, { status: 400 })
    data.sortOrder = values.sortOrder
  }
  if (!Object.keys(data).length) return NextResponse.json({ error: 'No changes were provided.' }, { status: 400 })
  try {
    const experience = await prisma.experience.update({ where: { id }, data })
    return NextResponse.json({ experience: toExperienceRecord(experience) })
  } catch { return NextResponse.json({ error: 'Could not update experience. Check that the entry exists and its URL is unique.' }, { status: 404 }) }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  try { await prisma.experience.delete({ where: { id } }); return NextResponse.json({ deleted: true }) }
  catch { return NextResponse.json({ error: 'Experience not found.' }, { status: 404 }) }
}
