import DOMPurify from 'dompurify'

// Sanitize HTML to prevent XSS
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'span'] })
}

// Sanitize string (basic)
export function sanitizeString(input: string, maxLength: number = 1000): string {
  const str = input.trim()
  if (str.length > maxLength) {
    return str.slice(0, maxLength)
  }
  // Remove any null bytes
  return str.replace(/\0/g, '')
}

// Validate and sanitize form data
export function sanitizeFormData(data: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeString(value)
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeFormData(value as Record<string, any>)
    } else {
      sanitized[key] = value
    }
  }
  return sanitized
}
