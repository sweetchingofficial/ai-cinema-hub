import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

// GET user's notifications (with pagination)
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const page = parseInt(searchParams.get('page') || '1')
  const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100)
  const unreadOnly = searchParams.get('unread') === 'true'

  const where = { userId: session.user.id }
  if (unreadOnly) {
    where.read = false
  }

  let notifications: any[] = []
  if (limit > 0) {
    notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })
  }
  const total = await prisma.notification.count({ where })
  const pages = limit > 0 ? Math.ceil(total / limit) : 0

  return NextResponse.json({
    notifications,
    pagination: { page, limit, total, pages }
  })
}

// PATCH: mark notifications as read (bulk)
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { notificationIds, markAll } = body

  if (markAll) {
    await prisma.notification.updateMany({
      where: { userId: session.user.id, read: false },
      data: { read: true }
    })
    return NextResponse.json({ success: true, message: 'All marked as read' })
  }

  if (!Array.isArray(notificationIds) || notificationIds.length === 0) {
    return NextResponse.json({ error: 'Provide notificationIds or markAll' }, { status: 400 })
  }

  // Update only user's own notifications
  const result = await prisma.notification.updateMany({
    where: { id: { in: notificationIds }, userId: session.user.id },
    data: { read: true }
  })

  return NextResponse.json({ success: true, modified: result.count })
}
