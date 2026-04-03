import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const video = await prisma.video.findUnique({
    where: { slug: params.slug },
    include: {
      creator: { select: { name: true, image: true } },
      episodes: { orderBy: { number: 'asc' } }
    }
  })

  if (!video) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Increment views
  await prisma.video.update({
    where: { id: video.id },
    data: { views: { increment: 1 } }
  })

  return NextResponse.json(video)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const video = await prisma.video.findUnique({
    where: { slug: params.slug }
  })

  if (!video) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (video.creatorId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await prisma.video.delete({ where: { id: video.id } })
  return NextResponse.json({ success: true })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const video = await prisma.video.findUnique({
    where: { slug: params.slug }
  })

  if (!video) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (video.creatorId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const updated = await prisma.video.update({
    where: { slug: params.slug },
    data: body,
    include: { creator: { select: { name: true, image: true } } }
  })

  return NextResponse.json(updated)
}
