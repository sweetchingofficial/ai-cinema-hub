import { prisma } from '@/lib/prisma'

// In-memory set for blocked IPs (use Redis/DB in prod)
const blockedIPs = new Set<string>()

export async function isIPBlocked(ip: string): Promise<boolean> {
  if (blockedIPs.has(ip)) return true

  // Check DB for user bans by IP
  const user = await prisma.user.findFirst({
    where: { ipAddress: ip, banned: true },
    select: { id: true }
  })

  if (user) {
    blockedIPs.add(ip)
    return true
  }

  return false
}

export async function blockIP(ip: string, reason?: string) {
  blockedIPs.add(ip)
  // In production, you'd also log this in audit and optionally store in a separate table
  console.log(`IP blocked: ${ip} Reason: ${reason}`)
}

export async function unblockIP(ip: string) {
  blockedIPs.delete(ip)
}

export function getClientIP(req: { headers: Headers }): string {
  const xff = req.headers.get('x-forwarded-for')
  const xrip = req.headers.get('x-real-ip')
  return xff ? xff.split(',')[0].trim() : xrip || 'unknown'
}
