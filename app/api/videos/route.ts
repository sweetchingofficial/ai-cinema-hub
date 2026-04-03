import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import { randomBytes } from 'crypto'
import { getClientIP, isIPBlocked } from '@/lib/security/ip-blocker'
import { checkRateLimit } from '@/lib/security/rate-limiter'
import { logAuditEvent } from '@/lib/security/audit'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '12')

  const where: any = { isPublic: true }
  if (type) where.type = type.toUpperCase()

  const skip = (page - 1) * limit

  const [videos, total] = await Promise.all([
    prisma.video.findMany({
      where,
      include: { creator: { select: { name: true, image: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit
    }),
    prisma.video.count({ where })
  ])

  return NextResponse.json({
    videos,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) }
  })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || !session.user.role || (session.user.role !== 'ADMIN' && session.user.role !== 'CREATOR')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const ip = getClientIP(req)

  // IP block check
  if (await isIPBlocked(ip)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }

  // Rate limit: 20 videos per hour per user
  const { allowed, remaining } = await checkRateLimit(`video:${session.user.id}`, 20, 60 * 60 * 1000)
  if (!allowed) {
    return NextResponse.json({ error: 'Too many video submissions. Try again later.' }, { status: 429, headers: { 'X-RateLimit-Remaining': '0' } })
  }

  const body = await req.json()
  const { title, description, type, genre, warnings, isAI, aiPrompt } = body

  if (!title || !type) {
    return NextResponse.json({ error: 'Title and type required' }, { status: 400 })
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') + '-' + randomBytes(4).toString('hex')

  const video = await prisma.video.create({
    data: {
      title,
      description,
      slug,
      type: type.toUpperCase() as 'MOVIE' | 'SERIES',
      genre: genre || [],
      warnings: warnings || [],
      creatorId: session.user.id,
      isAI: isAI || false,
      aiPrompt
    },
    include: { creator: { select: { name: true, image: true } } }
  })

  // Log creation
  await logAuditEvent({
    userId: session.user.id,
    action: 'VIDEO_CREATE',
    resource: 'video',
    resourceId: video.id,
    details: { title, type, isAI, warnings },
    ipAddress: ip,
    userAgent: req.headers.get('user-agent'),
  })

  const response = NextResponse.json(video, { status: 201 })
  response.headers.set('X-RateLimit-Remaining', remaining.toString())
  return response
}
