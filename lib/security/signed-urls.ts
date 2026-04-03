import { v2 as cloudinary } from 'cloudinary'
import crypto from 'crypto'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Sign a Cloudinary URL for secure delivery with expiration
export function signCloudinaryUrl(
  publicId: string,
  options: {
    resourceType?: 'image' | 'video'
    expiration?: number // seconds (default 3600)
    allowedFormats?: string[]
  } = {}
): string {
  const { resourceType = 'video', expiration = 3600, allowedFormats = ['mp4', 'webm'] } = options

  const timestamp = Math.floor(Date.now() / 1000) + expiration
  const params = new URLSearchParams({
    t: timestamp.toString(),
  })

  // optional: restrict IP (if needed) - requires environment variable with allowed IP pattern
  // params.append('ip', clientIp)

  // For video, we can set format if needed
  if (allowedFormats?.length) {
    params.append('f', allowedFormats.join(',') as any)
  }

  // Create signature
  const signature = crypto
    .createHmac('sha1', process.env.CLOUDINARY_API_SECRET!)
    .update(`public_id=${publicId}&${params.toString()}`)
    .digest('hex')

  params.append('signature', signature)
  params.append('api_key', process.env.CLOUDINARY_API_KEY!)

  const baseUrl = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`
  return `${baseUrl}/${publicId}?${params.toString()}`
}

// Generate a short-lived secure URL for a video
export function getSecureVideoUrl(publicId: string, expirySeconds: number = 3600): string {
  return signCloudinaryUrl(publicId, { resourceType: 'video', expiration: expirySeconds })
}

// For images, similar function
export function getSecureImageUrl(publicId: string, transformations?: Record<string, any>): string {
  const timestamp = Math.floor(Date.now() / 1000) + 3600
  const params = new URLSearchParams({
    t: timestamp.toString(),
  })

  if (transformations) {
    Object.entries(transformations).forEach(([k, v]) => {
      params.append(k, v.toString())
    })
  }

  const signature = crypto
    .createHmac('sha1', process.env.CLOUDINARY_API_SECRET!)
    .update(`public_id=${publicId}&${params.toString()}`)
    .digest('hex')

  params.append('signature', signature)
  params.append('api_key', process.env.CLOUDINARY_API_KEY!)

  return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/${publicId}?${params.toString()}`
}
