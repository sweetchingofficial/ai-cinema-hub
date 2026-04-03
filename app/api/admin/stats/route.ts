import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [
    totalUsers,
    totalVideos,
    totalViews,
    recentUsers,
    recentVideos,
    pendingReports
  ] = await Promise.all([
    prisma.user.count(),
    prisma.video.count(),
    prisma.video.aggregate({ _sum: { views: true } }),
    prisma.user.findMany({ take: 5, orderBy: { createdAt: 'desc' }, select: { email: true, name: true, role: true, createdAt: true } }),
    prisma.video.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { creator: { select: { name: true } } } }),
    prisma.report.count({ where: { status: 'PENDING' } })
  ])

  return NextResponse.json({
    totalUsers,
    totalVideos,
    totalViews: totalViews._sum.views || 0,
    recentUsers,
    recentVideos,
    pendingReports
  })
}
