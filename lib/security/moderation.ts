import cloudinary from 'cloudinary'
import { prisma } from '@/lib/prisma'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export type ModerationResult = {
  safe: boolean
  reason?: string
  confidence?: number
  categories?: {
    adult?: number
    violence?: number
    reasoning?: number
    explicit_nudity?: number
  }
}

// Use Cloudinary's moderation add-on if enabled
export async function moderateMedia(publicId: string, type: 'image' | 'video'): Promise<ModerationResult> {
  if (!process.env.CLOUDINARY_MODERATION_ENABLED) {
    // If not enabled, assume safe (or implement alternative)
    return { safe: true }
  }

  try {
    const result = await cloudinary.api.resource(publicId, { resource_type: type })
    const moderation = result.moderation || {}

    // Cloudinary returns categories with scores (0-1)
    const categories = moderation.categories || {}
    const reason = Object.entries(categories)
      .filter(([, score]) => score > 0.5)
      .map(([key]) => key)

    const isSafe = reason.length === 0

    return {
      safe: isSafe,
      reason: isSafe ? undefined : reason.join(', '),
      confidence: moderation.confidence,
      categories,
    }
  } catch (error) {
    console.error('Moderation check failed:', error)
    return { safe: false, reason: 'Moderation service error' }
  }
}

// For AI-generated video content, we can use an external ML service (placeholder)
export async function analyzeAIGeneratedContent(prompt: string, videoUrl?: string): Promise<ModerationResult> {
  // In production, connect to a service like:
  // - Hugging Face inference API
  // - Google Cloud Video Intelligence
  // - AWS Rekognition
  // For now, simple keyword-based filtering as fallback
  const unsafeKeywords = ['nude', 'sex', 'violence', 'kill', 'blood', 'gore', 'porn']
  const lower = prompt.toLowerCase()
  const found = unsafeKeywords.filter(k => lower.includes(k))

  if (found.length > 0) {
    return {
      safe: false,
      reason: 'Potentially unsafe content detected in prompt',
      confidence: 0.8,
    }
  }

  return { safe: true }
}
