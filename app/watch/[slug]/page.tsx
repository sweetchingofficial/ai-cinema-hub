'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Play, Eye, Calendar, User } from 'lucide-react'
import VideoCard from '@/components/video-card'
import VideoPlayer from '@/components/video-player'

interface VideoDetails {
  id: string
  title: string
  description: string | null
  type: 'MOVIE' | 'SERIES'
  genre: string[]
  views: number
  createdAt: string
  creator: { name: string; image?: string }
  episodes?: { id: string; number: number; title: string; videoUrl: string; thumbnail?: string }[]
}

export default function WatchPage() {
  const params = useParams()
  const slug = params.slug as string
  const [video, setVideo] = useState<VideoDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentEpisode, setCurrentEpisode] = useState<{ videoUrl: string; title: string } | null>(null)

  useEffect(() => {
    fetch(`/api/videos/${slug}`)
      .then(res => res.json())
      .then(data => {
        setVideo(data)
        if (data.type === 'SERIES' && data.episodes?.length > 0) {
          setCurrentEpisode({ videoUrl: data.episodes[0].videoUrl, title: data.episodes[0].title })
        } else if (data.episodes?.length > 0) {
          setCurrentEpisode({ videoUrl: data.episodes[0].videoUrl, title: data.episodes[0].title })
        } else {
          // For movies, we might not have episodes yet; in a real app, the video would have a direct URL
          setCurrentEpisode({ videoUrl: '', title: data.title })
        }
        setLoading(false)
      })
  }, [slug])

  if (loading) return <div className="text-center py-12">Loading...</div>
  if (!video) return <div className="text-center py-12">Video not found</div>

  const handleEpisodeSelect = (ep: { videoUrl: string; title: string }) => {
    setCurrentEpisode(ep)
  }

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            {currentEpisode?.videoUrl ? (
              <VideoPlayer
                src={currentEpisode.videoUrl}
                poster={video.episodes?.[0]?.thumbnail || ''}
                title={currentEpisode.title}
                className="w-full h-full"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Play className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p>Video not available yet</p>
                </div>
              </div>
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold">{video.title}</h1>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
              <span className="flex items-center gap-1"><Eye className="h-4 w-4" /> {video.views} views</span>
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {new Date(video.createdAt).toLocaleDateString()}</span>
              <span className="flex items-center gap-1"><User className="h-4 w-4" /> {video.creator.name}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {video.genre?.map(g => (
              <span key={g} className="bg-dark-surface px-2 py-1 rounded text-sm text-gray-300">
                {g}
              </span>
            ))}
          </div>

          <p className="text-gray-300">{video.description}</p>

          {video.type === 'SERIES' && video.episodes && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Episodes</h2>
              <div className="space-y-2">
                {video.episodes.map(ep => (
                  <Card
                    key={ep.id}
                    className={`bg-dark-surface border-dark-border cursor-pointer transition ${
                      currentEpisode?.title === ep.title ? 'border-primary' : ''
                    }`}
                    onClick={() => handleEpisodeSelect({ videoUrl: ep.videoUrl, title: ep.title })}
                  >
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <div className="font-medium">Episode {ep.number}: {ep.title}</div>
                      </div>
                      <Button size="sm" variant="outline" className="gap-2">
                        <Play className="h-4 w-4" /> Play
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">More like this</h2>
          <div className="space-y-4">
            <p className="text-gray-400">Related content will appear here.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
