import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Simple in-memory store for rate limits (use Redis in production)
const rateLimits = new Map<string, { count: number; resetTime: number }>()

export async function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number }> {
  const now = Date.now()
  const record = rateLimits.get(key)

  if (!record || now > record.resetTime) {
    rateLimits.set(key, {
      count: 1,
      resetTime: now + windowMs,
    })
    return { allowed: true, remaining: maxAttempts - 1 }
  }

  if (record.count >= maxAttempts) {
    return { allowed: false, remaining: 0 }
  }

  record.count += 1
  return { allowed: true, remaining: maxAttempts - record.count }
}

export async function clearRateLimit(key: string) {
  rateLimits.delete(key)
}

// Higher-order function for API route protection
export function withRateLimit(
  maxAttempts: number = 10,
  windowMs: number = 15 * 60 * 1000, // 15 minutes
  keyGen?: (req: NextRequest) => string | Promise<string>
) {
  return async (req: NextRequest, handler: (req: NextRequest) => Promise<NextResponse>) => {
    const key = keyGen ? await keyGen(req) : getDefaultKey(req)
    const { allowed, remaining } = await checkRateLimit(key, maxAttempts, windowMs)

    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
      )
    }

    const response = await handler(req)
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    return response
  }
}

function getDefaultKey(req: NextRequest): string {
  const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown'
  const method = req.method
  const url = req.nextUrl.pathname
  return `${method}:${url}:${ip}`
}

// Admin-level stricter limits
export const strictRateLimit = withRateLimit(5, 5 * 60 * 1000) // 5 attempts per 5 min
export const moderateRateLimit = withRateLimit(30, 60 * 1000) // 30 per minute
