import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'
import { toExperienceRecord } from '@/lib/portfolio-data'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const includeDrafts = isAuthorizedRequest(request) && new URL(request.url).searchParams.get('includeDrafts') === 'true'
  try {
    const where = includeDrafts ? {} : { published: true }
    const [skills, experienceRecords] = await Promise.all([
      prisma.skill.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] }),
      prisma.experience.findMany({ where, orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }] }),
    ])
    return NextResponse.json({ skills, experiences: experienceRecords.map(toExperienceRecord) }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error('GET /api/portfolio failed:', error)
    return NextResponse.json({ error: 'Could not load skills and experience.' }, { status: 500 })
  }
}
