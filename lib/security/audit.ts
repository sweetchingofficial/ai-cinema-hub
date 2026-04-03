import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '../api/auth/[...nextauth]/route'

export async function logAuditEvent(params: {
  userId?: string
  action: string
  resource?: string
  resourceId?: string
  details?: Record<string, any>
  ipAddress?: string
  userAgent?: string
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.userId,
        action: params.action,
        resource: params.resource,
        resourceId: params.resourceId,
        details: params.details ? JSON.stringify(params.details) : null,
        ipAddress: params.ipAddress,
        userAgent: params.userAgent,
      },
    })
  } catch (error) {
    console.error('Audit log failed:', error)
    // Don't throw - audit failures shouldn't break the main flow
  }
}

// Higher-order function to log API calls automatically
export function withAuditLog(
  action: string,
  resource: string,
  getResourceId: (req: any) => string | undefined,
  options?: { logDetails?: (req: any, res: any) => Record<string, any> | undefined }
) {
  return async (req: any, handler: (req: any) => Promise<any>) => {
    const session = await getServerSession(authOptions)
    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip')
    const ua = req.headers.get('user-agent')

    const start = Date.now()
    let result
    try {
      result = await handler(req)
      const details = options?.logDetails?.(req, result)
      await logAuditEvent({
        userId: session?.user?.id,
        action,
        resource,
        resourceId: getResourceId(req),
        details,
        ipAddress: ip,
        userAgent: ua,
      })
      return result
    } catch (error: any) {
      await logAuditEvent({
        userId: session?.user?.id,
        action: `${action}_FAILED`,
        resource,
        resourceId: getResourceId(req),
        details: { error: error.message, stack: error.stack },
        ipAddress: ip,
        userAgent: ua,
      })
      throw error
    }
  }
}
