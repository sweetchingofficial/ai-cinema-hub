'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Bell, Check, Link as LinkIcon } from 'lucide-react'
// Using native Intl for dates
import Link from 'next/link'
import { toast } from 'sonner'

interface Notification {
  id: string
  type: string
  read: boolean
  data: {
    commentId?: string
    videoId?: string
    videoSlug?: string
    fromUserName?: string
    message?: string
  }
  createdAt: string
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [totalUnread, setTotalUnread] = useState(0)

  const fetchNotifications = async (pageNum: number, append: boolean = false) => {
    try {
      const res = await fetch(`/api/notifications?page=${pageNum}&limit=20`)
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      if (append) {
        setNotifications(prev => [...prev, ...data.notifications])
      } else {
        setNotifications(data.notifications)
      }
      setHasMore(pageNum < data.pagination.pages)
      if (pageNum === 1) {
        setTotalUnread(data.notifications.filter((n: Notification) => !n.read).length)
      }
    } catch (err) {
      toast.error('Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications(1, false)
  }, [])

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchNotifications(page + 1, true)
      setPage(prev => prev + 1)
    }
  }

  const markAsRead = async (ids: string[]) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: ids }),
      })
      if (!res.ok) throw new Error('Failed')
      setNotifications(prev => prev.map(n => ids.includes(n.id) ? { ...n, read: true } : n))
      setTotalUnread(prev => Math.max(0, prev - ids.length))
      toast.success('Marked as read')
    } catch {
      toast.error('Failed to update')
    }
  }

  const markAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      })
      if (!res.ok) throw new Error('Failed')
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setTotalUnread(0)
      toast.success('All marked as read')
    } catch {
      toast.error('Failed to update')
    }
  }

  const getNotificationText = (n: Notification) => {
    const { type, data } = n
    if (type === 'comment_reply') {
      return `${data.fromUserName} replied to your comment.`
    } else if (type === 'comment_on_video') {
      return `${data.fromUserName} commented on your video.`
    }
    return 'New notification'
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Bell className="h-8 w-8 animate-pulse" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>
        {totalUnread > 0 && (
          <Button variant="outline" size="sm" onClick={markAllAsRead}>
            <Check className="mr-2 h-4 w-4" />
            Mark all as read
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-center text-gray-400">
            <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No notifications yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {notifications.map(n => (
            <Card key={n.id} className={`bg-dark-surface border-dark-border ${!n.read ? 'border-l-4 border-l-primary' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className={n.read ? 'text-gray-300' : 'text-white font-medium'}>
                      {getNotificationText(n)}
                    </p>
                    {n.data.message && (
                      <p className="text-sm text-gray-400 mt-1 line-clamp-2">{n.data.message}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>{new Date(n.createdAt).toLocaleString('he-IL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      {!n.read && (
                        <span className="text-primary">New</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    {n.data.videoSlug && (
                      <Link href={`/watch/${n.data.videoSlug}`}>
                        <Button variant="ghost" size="sm">
                          <LinkIcon className="h-4 w-4" />
                        </Button>
                      </Link>
                    )}
                    {!n.read && (
                      <Button variant="ghost" size="sm" onClick={() => markAsRead([n.id])}>
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {hasMore && (
            <div className="flex justify-center mt-6">
              <Button variant="outline" onClick={loadMore} disabled={loading}>
                Load More
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
