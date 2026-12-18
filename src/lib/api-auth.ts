import { timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

export function isAuthorizedRequest(request: NextRequest) {
  const expected = process.env.PORTFOLIO_API_TOKEN
  const received = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? ''
  return Boolean(expected && received && safeEqual(received, expected))
}
