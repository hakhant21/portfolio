import { NextRequest, NextResponse } from 'next/server'
import { isAuthorizedRequest } from '@/lib/api-auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  if (!isAuthorizedRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ messages })
}
