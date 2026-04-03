import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

// GET public profile by userId
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)

  const userId = params.id

  // Fetch user with public fields only
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      firstName: true,
      lastName: true,
      image: true,
      bio: true,
      location: true,
      website: true,
      socialLinks: true,
      isProfilePublic: true,
      createdAt: true,
      _count: {
        select: {
          videos: { where: { isPublic: true } },
        },
      },
    },
  })

  if (!user || !user.isProfilePublic) {
    return NextResponse.json({ error: 'User not found or profile is private' }, { status: 404 })
  }

  // Parse socialLinks JSON if exists
  let parsedSocial = {}
  if (user.socialLinks) {
    try {
      parsedSocial = JSON.parse(user.socialLinks as string)
    } catch (e) {
      parsedSocial = {}
    }
  }

  return NextResponse.json({
    user: {
      ...user,
      socialLinks: parsedSocial,
      totalVideos: user._count.videos,
    },
  })
}

// PATCH to update your own profile (requires auth)
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.id !== params.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { bio, location, website, socialLinks, isProfilePublic } = body

  // Validate socialLinks as object
  let socialJson: string | null = null
  if (socialLinks && typeof socialLinks === 'object') {
    socialJson = JSON.stringify(socialLinks)
  } else if (socialLinks !== undefined) {
    return NextResponse.json({ error: 'socialLinks must be an object' }, { status: 400 })
  }

  const updatedUser = await prisma.user.update({
    where: { id: params.id },
    data: {
      bio,
      location,
      website,
      socialLinks: socialJson,
      isProfilePublic,
    },
    select: {
      id: true,
      name: true,
      firstName: true,
      lastName: true,
      email: true,
      image: true,
      bio: true,
      location: true,
      website: true,
      socialLinks: true,
      isProfilePublic: true,
      updatedAt: true,
    },
  })

  // Parse socialLinks for response
  let parsedSocial = {}
  if (updatedUser.socialLinks) {
    try {
      parsedSocial = JSON.parse(updatedUser.socialLinks as string)
    } catch (e) {
      parsedSocial = {}
    }
  }

  return NextResponse.json({
    user: {
      ...updatedUser,
      socialLinks: parsedSocial,
    },
  })
}
