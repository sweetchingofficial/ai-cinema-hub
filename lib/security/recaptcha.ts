import { NextRequest } from 'next/server'

const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET || ''

interface ReCaptchaResponse {
  success: boolean
  score?: number
  action?: string
  challenge_ts?: string
  hostname?: string
  error-codes?: string[]
}

export async function verifyRecaptcha(token: string, action?: string): Promise<{ valid: boolean; score?: number }> {
  if (!RECAPTCHA_SECRET) {
    // If not configured, skip verification (development)
    return { valid: true, score: 0.9 }
  }

  try {
    const url = `https://www.google.com/recaptcha/api/siteverify`
    const formData = new URLSearchParams()
    formData.append('secret', RECAPTCHA_SECRET)
    formData.append('response', token)

    const res = await fetch(url, {
      method: 'POST',
      body: formData,
    })

    const data: ReCaptchaResponse = await res.json()

    if (!data.success) {
      return { valid: false }
    }

    if (action && data.action !== action) {
      return { valid: false }
    }

    // For v3, score threshold (default 0.5)
    const threshold = 0.5
    return { valid: data.score ? data.score >= threshold : false, score: data.score }
  } catch (error) {
    console.error('reCAPTCHA verification error:', error)
    return { valid: false }
  }
}

// Helper to extract token from request (header or body)
export async function verifyRecaptchaFromRequest(
  req: NextRequest,
  action?: string
): Promise<{ valid: boolean; score?: number }> {
  const token = req.headers.get('x-recaptcha-token')
  if (!token) {
    return { valid: false }
  }
  return await verifyRecaptcha(token, action)
}
