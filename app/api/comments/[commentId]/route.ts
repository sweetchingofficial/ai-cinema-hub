import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

// PATCH: edit comment content
export async function PATCH(
  req: NextRequest,
  { params }: { params: { commentId: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const comment = await prisma.comment.findUnique({
    where: { id: params.commentId },
  })

  if (!comment) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }

  // Authorization: only owner, video creator, or admin can edit
  const isOwner = comment.userId === session.user.id
  const isVideoCreator = comment.videoId
    ? (await prisma.video.findUnique({ where: { id: comment.videoId }, select: { creatorId: true } }))?.creatorId === session.user.id
    : false
  const isAdmin = session.user.role === 'ADMIN'

  if (!isOwner && !isVideoCreator && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { content } = body
  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return NextResponse.json({ error: 'Content is required' }, { status: 400 })
  }

  const updated = await prisma.comment.update({
    where: { id: params.commentId },
    data: { content: content.trim() },
    include: {
      user: { select: { id: true, name: true, firstName: true, lastName: true, image: true } },
    },
  })

  return NextResponse.json(updated)
}

// DELETE: remove comment
export async function DELETE(
  req: NextRequest,
  { params }: { params: { commentId: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const comment = await prisma.comment.findUnique({
    where: { id: params.commentId },
  })

  if (!comment) {
    return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
  }

  // Authorization: owner, video creator, or admin can delete
  const isOwner = comment.userId === session.user.id
  const isVideoCreator = comment.videoId
    ? (await prisma.video.findUnique({ where: { id: comment.videoId }, select: { creatorId: true } }))?.creatorId === session.user.id
    : false
  const isAdmin = session.user.role === 'ADMIN'

  if (!isOwner && !isVideoCreator && !isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await prisma.comment.delete({ where: { id: params.commentId } })

  return NextResponse.json({ success: true })
}
