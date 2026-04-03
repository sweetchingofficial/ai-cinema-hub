import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import speakeasy from 'speakeasy'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { token } = body

  if (!token) {
    return NextResponse.json({ error: 'Token required' }, { status: 400 })
  }

  const twoFactor = await prisma.twoFactor.findUnique({
    where: { userId: session.user.id },
  })

  if (!twoFactor || !twoFactor.enabled) {
    return NextResponse.json({ error: '2FA not enabled' }, { status: 400 })
  }

  const verified = speakeasy.totp.verify({
    secret: twoFactor.secret,
    encoding: 'base32',
    token,
  })

  if (!verified) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
  }

  await prisma.twoFactor.update({
    where: { userId: session.user.id },
    data: { enabled: false, backupCodes: null },
  })

  return NextResponse.json({ success: true, message: '2FA disabled' })
}
