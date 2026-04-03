import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  // Gather all user data
  const [user, videos, reports, auditLogs] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.video.findMany({ where: { creatorId: userId } }),
    prisma.report.findMany({ where: { reporterId: userId } }),
    prisma.auditLog.findMany({ where: { userId } }),
  ])

  const exportData = {
    user,
    videos,
    reports,
    auditLogs,
    exportedAt: new Date().toISOString(),
  }

  return NextResponse.json(exportData, {
    headers: {
      'Content-Disposition': `attachment; filename="user-data-${userId}.json"`,
    },
  })
}
