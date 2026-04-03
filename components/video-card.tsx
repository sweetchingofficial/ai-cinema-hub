'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Play, Eye } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Video } from '@prisma/client'

interface VideoCardProps {
  video: Video & { creator: { name: string; image?: string } }
}

export default function VideoCard({ video }: VideoCardProps) {
  return (
    <Link href={`/watch/${video.slug}`}>
      <Card className="bg-dark-surface border-dark-border overflow-hidden hover:border-primary transition group">
        <div className="relative aspect-video bg-dark-bg">
          {video.episodes?.[0]?.thumbnail ? (
            <img
              src={video.episodes[0].thumbnail}
              alt={video.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              <Play className="h-12 w-12 opacity-50" />
            </div>
          )}
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
            <Play className="h-16 w-16 text-white" />
          </div>
          <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
            {video.type === 'SERIES' ? 'Series' : 'Movie'}
          </div>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg line-clamp-1">{video.title}</h3>
          <p className="text-sm text-gray-400 mt-1 line-clamp-2">{video.description}</p>
          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
            <Eye className="h-3 w-3" />
            <span>{video.views} views</span>
            <span>•</span>
            <span>{video.creator.name}</span>
          </div>
          <div className="flex gap-2 mt-2 flex-wrap">
            {video.genre?.slice(0, 3).map(g => (
              <span key={g} className="text-xs bg-dark-border px-2 py-0.5 rounded text-gray-300">
                {g}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
