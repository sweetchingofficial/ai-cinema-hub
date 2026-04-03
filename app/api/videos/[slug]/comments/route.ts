import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

// GET comments for a video
export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const { searchParams } = new URL(req.url)
  const parentId = searchParams.get('parentId') || null
  const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100)

  // Find video by slug
  const video = await prisma.video.findUnique({
    where: { slug: params.slug },
    select: { id: true, isPublic: true },
  })

  if (!video) {
    return NextResponse.json({ error: 'Video not found' }, { status: 404 })
  }

  // If video not public, must be authenticated and authorized (creator or admin)
  const session = await getServerSession(authOptions)
  if (!video.isPublic) {
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    // Allow creator or admin to view
    if (video.creatorId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  const where: any = { videoId: video.id }
  if (parentId) {
    where.parentId = parentId
  } else {
    where.parentId = null
  }

  const comments = await prisma.comment.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
    take: limit,
  })

  // For top-level comments, also fetch total replies count (lightweight)
  if (!parentId) {
    const ids = comments.map(c => c.id)
    const replyCounts = await prisma.comment.groupBy({
      by: ['parentId'],
      where: { parentId: { in: ids } },
      _count: { parentId: true },
    })
    const countsMap = new Map(replyCounts.map(r => [r.parentId, r._count.parentId]))
    const enriched = comments.map(c => ({
      ...c,
      replyCount: countsMap.get(c.id) || 0,
    }))
    return NextResponse.json({ comments: enriched, total: comments.length })
  }

  return NextResponse.json({ comments, total: comments.length })
}

// POST a new comment or reply
export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const video = await prisma.video.findUnique({
    where: { slug: params.slug },
    select: { id: true, slug: true, creatorId: true, isPublic: true },
  })

  if (!video) {
    return NextResponse.json({ error: 'Video not found' }, { status: 404 })
  }

  // For non-public videos, only creator and admins can comment (optional policy)
  if (!video.isPublic) {
    if (video.creatorId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
  }

  const body = await req.json()
  const { content, parentId } = body

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return NextResponse.json({ error: 'Content is required' }, { status: 400 })
  }

  // If parentId provided, verify it exists and belongs to the same video
  let validatedParentId: string | null = null
  if (parentId) {
    const parentComment = await prisma.comment.findUnique({
      where: { id: parentId },
      select: { id: true, videoId: true },
    })
    if (!parentComment || parentComment.videoId !== video.id) {
      return NextResponse.json({ error: 'Invalid parent comment' }, { status: 400 })
    }
    validatedParentId = parentId
  }

  const comment = await prisma.comment.create({
    data: {
      content: content.trim(),
      userId: session.user.id,
      videoId: video.id,
      parentId: validatedParentId,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          firstName: true,
          lastName: true,
          image: true,
        },
      },
    },
  })

  // Create notifications
  try {
    // If this is a reply, notify the parent comment author (if different)
    if (validatedParentId) {
      const parentComment = await prisma.comment.findUnique({
        where: { id: validatedParentId },
        select: { userId: true },
      })
      if (parentComment && parentComment.userId !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: parentComment.userId,
            type: 'comment_reply',
            read: false,
            data: {
              commentId: comment.id,
              videoId: video.id,
              videoSlug: video.slug,
              fromUserId: session.user.id,
              fromUserName: session.user.name || session.user.email,
              message: content.substring(0, 100),
            },
          },
        })
      }
    } else {
      // Top-level comment: notify video creator if different
      if (video.creatorId && video.creatorId !== session.user.id) {
        await prisma.notification.create({
          data: {
            userId: video.creatorId,
            type: 'comment_on_video',
            read: false,
            data: {
              commentId: comment.id,
              videoId: video.id,
              videoSlug: video.slug,
              fromUserId: session.user.id,
              fromUserName: session.user.name || session.user.email,
              message: content.substring(0, 100),
            },
          },
        })
      }
    }
  } catch (err) {
    console.error('Failed to create notification:', err)
    // Do not fail the request if notification fails
  }

  return NextResponse.json(comment, { status: 201 })
}
