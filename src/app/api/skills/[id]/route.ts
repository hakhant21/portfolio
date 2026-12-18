import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  let body: unknown
  try { body = await request.json() } catch { return NextResponse.json({ error: 'Expected a JSON body.' }, { status: 400 }) }
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Skill data must be an object.' }, { status: 400 })
  const values = body as Record<string, unknown>
  const data: Record<string, unknown> = {}
  for (const field of ['name', 'category', 'level', 'summary'] as const) {
    if (field in values) {
      if (typeof values[field] !== 'string' || !values[field].trim()) return NextResponse.json({ error: `${field} is required.` }, { status: 400 })
      data[field] = values[field].trim()
    }
  }
  if ('published' in values) {
    if (typeof values.published !== 'boolean') return NextResponse.json({ error: 'published must be a boolean.' }, { status: 400 })
    data.published = values.published
  }
  if ('sortOrder' in values) {
    if (!Number.isInteger(values.sortOrder)) return NextResponse.json({ error: 'sortOrder must be an integer.' }, { status: 400 })
    data.sortOrder = values.sortOrder
  }
  if (!Object.keys(data).length) return NextResponse.json({ error: 'No changes were provided.' }, { status: 400 })
  try { return NextResponse.json({ skill: await prisma.skill.update({ where: { id }, data }) }) }
  catch { return NextResponse.json({ error: 'Could not update skill. Check that the name is unique.' }, { status: 404 }) }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  try { await prisma.skill.delete({ where: { id } }); return NextResponse.json({ deleted: true }) }
  catch { return NextResponse.json({ error: 'Skill not found.' }, { status: 404 }) }
}
