import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const userId = session.user.id

  // Anonymize user data (GDPR right to erasure)
  await prisma.user.update({
    where: { id: userId },
    data: {
      name: null,
      firstName: null,
      lastName: null,
      email: `deleted-${userId}@deleted.com`,
      image: null,
      password: null, // remove password
      banned: true,
      banReason: 'GDPR deletion request',
    },
  })

  // Optionally delete or anonymize related data
  // For legal compliance, you might want to keep some logs
  await prisma.video.updateMany({
    where: { creatorId: userId },
    data: { description: null, isPublic: false },
  })

  // Sign out after deletion request
  return NextResponse.json({ success: true, message: 'Deletion request received. Your account will be anonymized.' })
}
