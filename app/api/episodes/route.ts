import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { videoId, number, title, description, videoUrl, thumbnail, duration } = body

  if (!videoId || !number || !title || !videoUrl) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const video = await prisma.video.findUnique({
    where: { id: videoId }
  })

  if (!video) return NextResponse.json({ error: 'Video not found' }, { status: 404 })
  if (video.creatorId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const episode = await prisma.episode.create({
    data: {
      number,
      title,
      description,
      videoId,
      videoUrl,
      thumbnail,
      duration
    }
  })

  return NextResponse.json(episode, { status: 201 })
}
