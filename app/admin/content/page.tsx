'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

interface Video {
  id: string
  title: string
  slug: string
  type: 'MOVIE' | 'SERIES'
  genre: string[]
  views: number
  createdAt: string
  creator: { name: string; email: string }
  isPublic: boolean
}

export default function AdminContentPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/videos?limit=100')
      .then(res => res.json())
      .then(data => {
        setVideos(data.videos)
        setLoading(false)
      })
  }, [])

  const togglePublic = async (slug: string, currentlyPublic: boolean) => {
    const res = await fetch(`/api/videos/${slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic: !currentlyPublic })
    })
    if (res.ok) {
      setVideos(videos.map(v => v.slug === slug ? { ...v, isPublic: !currentlyPublic } : v))
      toast.success('Visibility updated')
    }
  }

  const deleteVideo = async (slug: string) => {
    if (!confirm('Are you sure?')) return
    const res = await fetch(`/api/videos/${slug}`, { method: 'DELETE' })
    if (res.ok) {
      setVideos(videos.filter(v => v.slug !== slug))
      toast.success('Video deleted')
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Content Management</h1>

      {loading ? (
        <p className="text-gray-400">Loading content...</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>All Videos ({videos.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-border">
                    <th className="text-left p-2">Title</th>
                    <th className="text-left p-2">Creator</th>
                    <th className="text-left p-2">Type</th>
                    <th className="text-left p-2">Views</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {videos.map(video => (
                    <tr key={video.id} className="border-b border-dark-border hover:bg-dark-surface">
                      <td className="p-2 max-w-xs truncate">{video.title}</td>
                      <td className="p-2">{video.creator.name}</td>
                      <td className="p-2">{video.type}</td>
                      <td className="p-2">{video.views}</td>
                      <td className="p-2">
                        <Badge variant={video.isPublic ? "default" : "secondary"}>
                          {video.isPublic ? 'Public' : 'Draft'}
                        </Badge>
                      </td>
                      <td className="p-2 flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => togglePublic(video.slug, video.isPublic)}>
                          {video.isPublic ? 'Unpublish' : 'Publish'}
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => deleteVideo(video.slug)}>
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
