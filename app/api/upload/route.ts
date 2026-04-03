import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { v2 as cloudinary } from 'cloudinary'
import { Readable } from 'stream'
import { getClientIP, isIPBlocked } from '@/lib/security/ip-blocker'
import { checkRateLimit } from '@/lib/security/rate-limiter'
import { logAuditEvent } from '@/lib/security/audit'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
})

function uploadToCloudinary(buffer: Buffer, resourceType: 'image' | 'video') {
  return new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType },
      (error, result) => {
        if (error) reject(error)
        else resolve(result as { secure_url: string; public_id: string })
      }
    )
    Readable.from(buffer).pipe(uploadStream)
  })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const ip = getClientIP(req)

  // IP block check
  if (await isIPBlocked(ip)) {
    return NextResponse.json({ error: 'Access denied' }, { status: 403 })
  }

  // Rate limit: 10 uploads per 15 minutes per user
  const { allowed, remaining } = await checkRateLimit(`upload:${session.user.id}`, 10, 15 * 60 * 1000)
  if (!allowed) {
    return NextResponse.json({ error: 'Too many upload attempts. Try again later.' }, { status: 429, headers: { 'X-RateLimit-Remaining': '0' } })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file') as File
    const type = formData.get('type') as string

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const resourceType = type === 'video' ? 'video' : 'image'
    const result = await uploadToCloudinary(buffer, resourceType)

    // Log successful upload
    await logAuditEvent({
      userId: session.user.id,
      action: 'UPLOAD_SUCCESS',
      resource: 'file',
      resourceId: result.public_id,
      details: { type: resourceType, size: file.size },
      ipAddress: ip,
      userAgent: req.headers.get('user-agent'),
    })

    const response = NextResponse.json({ url: result.secure_url, publicId: result.public_id })
    response.headers.set('X-RateLimit-Remaining', remaining.toString())
    return response
  } catch (error) {
    console.error('Upload error:', error)
    await logAuditEvent({
      userId: session.user.id,
      action: 'UPLOAD_FAILED',
      ipAddress: ip,
      details: { error: (error as Error).message },
    })
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
