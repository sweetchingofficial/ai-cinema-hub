import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { prisma } from '@/lib/prisma'
import speakeasy from 'speakeasy'
import QRCode from 'qrcode'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Check if already enabled
  const existing = await prisma.twoFactor.findUnique({
    where: { userId: session.user.id },
  })

  if (existing?.enabled) {
    return NextResponse.json({ enabled: true, message: '2FA already enabled' })
  }

  // Generate new secret
  const secret = speakeasy.generateSecret({
    name: `AI Cinema Hub (${session.user.email})`,
    issuer: 'AI Cinema Hub',
  })

  // Generate QR code as data URL
  const qrDataUrl = await QRCode.toDataURL(secret.otpauth_url!)

  // Temporarily store secret in DB (not yet enabled) - mark with enabled=false
  await prisma.twoFactor.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      secret: secret.base32,
      enabled: false,
    },
    update: {
      secret: secret.base32,
      enabled: false,
    },
  })

  return NextResponse.json({
    secret: secret.base32,
    qrCode: qrDataUrl,
    manualEntry: secret.otpauth_url,
  })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { token, backupCodes } = body

  if (!token) {
    return NextResponse.json({ error: 'Token required' }, { status: 400 })
  }

  const twoFactor = await prisma.twoFactor.findUnique({
    where: { userId: session.user.id },
  })

  if (!twoFactor) {
    return NextResponse.json({ error: '2FA not setup. Get QR first.' }, { status: 400 })
  }

  if (twoFactor.enabled) {
    return NextResponse.json({ error: '2FA already enabled' }, { status: 400 })
  }

  // Verify token
  const verified = speakeasy.totp.verify({
    secret: twoFactor.secret,
    encoding: 'base32',
    token,
  })

  if (!verified) {
    return NextResponse.json({ error: 'Invalid token' }, { status: 400 })
  }

  // Generate backup codes (10 codes)
  const backup = Array.from({ length: 10 }, () =>
    crypto.randomBytes(4).toString('hex').toUpperCase()
  )

  await prisma.twoFactor.update({
    where: { userId: session.user.id },
    data: {
      enabled: true,
      backupCodes: JSON.stringify(backup),
    },
  })

  return NextResponse.json({ success: true, backupCodes: backup })
}
