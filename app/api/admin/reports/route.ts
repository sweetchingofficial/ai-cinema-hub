import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const reports = await prisma.report.findMany({
    include: {
      reporter: { select: { email: true, name: true } },
      reported: { select: { title: true, slug: true } }
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json({ reports })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { reportId, status } = body

  const report = await prisma.report.update({
    where: { id: reportId },
    data: { status }
  })

  return NextResponse.json(report)
}
