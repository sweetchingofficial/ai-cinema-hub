'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { MapPin, Link as LinkIcon, Loader2, Video } from 'lucide-react'
import Link from 'next/link'

interface SocialLinks {
  twitter?: string
  youtube?: string
  instagram?: string
  [key: string]: string | undefined
}

interface UserProfile {
  id: string
  name: string | null
  firstName: string | null
  lastName: string | null
  image: string | null
  bio: string | null
  location: string | null
  website: string | null
  socialLinks: SocialLinks
  isProfilePublic: boolean
  createdAt: string
  totalVideos: number
}

export default function UserProfilePage() {
  const params = useParams()
  const userId = params.id as string

  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(`/api/users/${userId}`)
        if (!res.ok) {
          if (res.status === 404) {
            setError('User not found or profile is private')
          } else {
            setError('Failed to load profile')
          }
          return
        }
        const data = await res.json()
        setUser(data.user)
      } catch (err) {
        setError('An error occurred')
      } finally {
        setLoading(false)
      }
    }

    if (userId) {
      fetchUser()
    }
  }, [userId])

  const getInitials = (name: string | null, firstName: string | null, lastName: string | null) => {
    if (firstName && lastName) return `${firstName[0]}${lastName[0]}`.toUpperCase()
    if (name) return name.slice(0, 2).toUpperCase()
    return 'U'
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error || !user) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle className="text-center text-red-500">Profile Not Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-gray-400">{error || 'User does not exist or profile is private.'}</p>
            <div className="mt-4 text-center">
              <Link href="/feed">
                <Button>Back to Feed</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const fullName = user.name || (user.firstName && user.lastName) ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : null
  const initials = getInitials(user.name, user.firstName, user.lastName)

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <Avatar className="h-24 w-24">
            <AvatarImage src={user.image || undefined} alt={fullName || 'User'} />
            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 text-center sm:text-left space-y-2">
            <CardTitle className="text-2xl">{fullName || 'Unnamed User'}</CardTitle>
            <div className="flex flex-wrap gap-4 justify-center sm:justify-start text-sm text-gray-400">
              {user.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{user.location}</span>
                </div>
              )}
              {user.website && (
                <a
                  href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-primary hover:underline"
                >
                  <LinkIcon className="h-4 w-4" />
                  <span>Website</span>
                </a>
              )}
            </div>
            <p className="text-gray-300 mt-4 whitespace-pre-wrap">{user.bio || 'No bio yet.'}</p>
          </div>
        </CardHeader>
      </Card>

      {/* Social Links */}
      {(user.socialLinks && Object.values(user.socialLinks).some(v => v)) && (
        <Card>
          <CardHeader>
            <CardTitle>Social Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {user.socialLinks.twitter && (
                <Button asChild variant="outline" size="sm">
                  <a href={`https://twitter.com/${user.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer">
                    Twitter
                  </a>
                </Button>
              )}
              {user.socialLinks.youtube && (
                <Button asChild variant="outline" size="sm">
                  <a href={`https://youtube.com/@${user.socialLinks.youtube}`} target="_blank" rel="noopener noreferrer">
                    YouTube
                  </a>
                </Button>
              )}
              {user.socialLinks.instagram && (
                <Button asChild variant="outline" size="sm">
                  <a href={`https://instagram.com/${user.socialLinks.instagram}`} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Videos Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            Videos ({user.totalVideos})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {user.totalVideos === 0 ? (
            <p className="text-gray-400 text-center py-8">This user hasn't uploaded any public videos yet.</p>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400">Videos list will be implemented soon.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="text-center text-sm text-gray-500 mt-8">
        Member since {new Date(user.createdAt).toLocaleDateString('he-IL')}
      </div>
    </div>
  )
}
