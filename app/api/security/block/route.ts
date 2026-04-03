import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import { blockIP, unblockIP } from '@/lib/security/ip-blocker'
import { logAuditEvent } from '@/lib/security/audit'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { ip, reason, action } = body

  if (!ip) {
    return NextResponse.json({ error: 'IP required' }, { status: 400 })
  }

  if (action === 'unblock') {
    await unblockIP(ip)
    await logAuditEvent({
      userId: session.user.id,
      action: 'IP_UNBLOCK',
      resource: 'ip',
      resourceId: ip,
      details: { reason },
      ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
    })
    return NextResponse.json({ success: true, message: 'IP unblocked' })
  }

  await blockIP(ip, reason)
  await logAuditEvent({
    userId: session.user.id,
    action: 'IP_BLOCK',
    resource: 'ip',
    resourceId: ip,
    details: { reason },
    ipAddress: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip'),
  })

  return NextResponse.json({ success: true, message: 'IP blocked' })
}
