'use client'

import { useEffect, useState, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { MessageCircle, Reply, Trash2, Edit, Loader2, Send } from 'lucide-react'
import { toast } from 'sonner'

interface Comment {
  id: string
  content: string
  createdAt: string
  userId: string
  videoId: string
  parentId: string | null
  user: {
    id: string
    name: string | null
    firstName: string | null
    lastName: string | null
    image: string | null
  }
}

interface CommentNode extends Comment {
  replies: CommentNode[]
}

interface CommentsSectionProps {
  videoSlug: string
  creatorId?: string // video creator ID for moderation
}

export default function CommentsSection({ videoSlug, creatorId }: CommentsSectionProps) {
  const { data: session } = useSession()
  const [flatComments, setFlatComments] = useState<Comment[]>([])
  const [treeRoots, setTreeRoots] = useState<CommentNode[]>([])
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState<Record<string, string>>({})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editContent, setEditContent] = useState<Record<string, string>>({})

  const fetchComments = async () => {
    try {
      // Fetch all comments (no parentId filter)
      const res = await fetch(`/api/videos/${videoSlug}/comments?limit=100`)
      if (!res.ok) throw new Error('Failed')
      const data = await res.json()
      setFlatComments(data.comments)
      buildTree(data.comments)
    } catch (err) {
      toast.error('Failed to load comments')
    } finally {
      setLoading(false)
    }
  }

  const buildTree = (comments: Comment[]) => {
    const map = new Map<string, CommentNode>()
    const roots: CommentNode[] = []

    // Initialize map with empty replies
    comments.forEach(c => {
      map.set(c.id, { ...c, replies: [] })
    })

    // Assign children
    comments.forEach(c => {
      if (c.parentId && map.has(c.parentId)) {
        map.get(c.parentId)!.replies.push(map.get(c.id)!)
      } else {
        roots.push(map.get(c.id)!)
      }
    })

    setTreeRoots(roots)
  }

  useEffect(() => {
    fetchComments()
  }, [videoSlug])

  const canModerate = (commentUserId: string) => {
    return session?.user?.id === commentUserId || session?.user?.role === 'ADMIN' || session?.user?.id === creatorId
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || submitting) return
    setSubmitting(true)
    try {
      const res = await fetch(`/api/videos/${videoSlug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment }),
      })
      if (!res.ok) throw new Error('Failed')
      const saved = await res.json()
      // Optimistic: add to flat list and rebuild tree
      const newFlat = [saved, ...flatComments]
      setFlatComments(newFlat)
      buildTree(newFlat)
      setNewComment('')
      toast.success('Comment added')
    } catch {
      toast.error('Failed to post comment')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReplySubmit = async (parentId: string) => {
    const content = replyContent[parentId]
    if (!content?.trim()) return
    try {
      const res = await fetch(`/api/videos/${videoSlug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, parentId }),
      })
      if (!res.ok) throw new Error('Failed')
      const saved = await res.json()
      // Update flat list + tree
      const newFlat = [saved, ...flatComments]
      setFlatComments(newFlat)
      buildTree(newFlat)
      setReplyingTo(null)
      setReplyContent(prev => ({ ...prev, [parentId]: '' }))
      toast.success('Reply posted')
    } catch {
      toast.error('Failed to post reply')
    }
  }

  const handleDelete = async (commentId: string) => {
    if (!confirm('Delete this comment?')) return
    try {
      const res = await fetch(`/api/comments/${commentId}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed')
      // Remove from flat and rebuild tree
      const newFlat = flatComments.filter(c => c.id !== commentId)
      setFlatComments(newFlat)
      buildTree(newFlat)
      toast.success('Comment deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const handleEdit = async (commentId: string) => {
    const content = editContent[commentId]
    if (!content?.trim()) return
    try {
      const res = await fetch(`/api/comments/${commentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) throw new Error('Failed')
      // Update flat
      setFlatComments(prev => prev.map(c => c.id === commentId ? { ...c, content } : c))
      // Rebuild tree to reflect change in all places
      buildTree(flatComments.map(c => c.id === commentId ? { ...c, content } : c))
      setEditingId(null)
      setEditContent(prev => ({ ...prev, [commentId]: '' }))
      toast.success('Comment updated')
    } catch {
      toast.error('Failed to update')
    }
  }

  const getInitials = (name: string | null, firstName: string | null, lastName: string | null) => {
    if (firstName && lastName) return `${firstName[0]}${lastName[0]}`.toUpperCase()
    if (name) return name.slice(0, 2).toUpperCase()
    return 'U'
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  }

  // Recursive render for comment and its replies
  const renderComment = (comment: CommentNode, depth: number = 0) => {
    const isEditing = editingId === comment.id
    const canUserModerate = canModerate(comment.user.id)

    return (
      <div key={comment.id} className={depth > 0 ? 'ml-8 border-l-2 border-dark-border pl-4' : ''}>
        <div className="flex items-start gap-3 py-2">
          <Avatar className="h-10 w-10">
            <AvatarImage src={comment.user.image || undefined} alt={comment.user.name || ''} />
            <AvatarFallback>{getInitials(comment.user.name, comment.user.firstName, comment.user.lastName)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <p className="font-medium text-gray-200">
                {comment.user.name ||
                  `${comment.user.firstName || ''} ${comment.user.lastName || ''}`.trim() ||
                  'Anonymous'}
              </p>
              <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
            </div>

            {isEditing ? (
              <div className="mt-2 space-y-2">
                <Textarea
                  value={editContent[comment.id] || comment.content}
                  onChange={e => setEditContent(prev => ({ ...prev, [comment.id]: e.target.value }))}
                  rows={2}
                  className="bg-dark-bg border-dark-border"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleEdit(comment.id)}>Save</Button>
                  <Button size="sm" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-1 text-gray-300 whitespace-pre-wrap">{comment.content}</p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  {session?.user && (
                    <button
                      onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      className="flex items-center gap-1 text-gray-400 hover:text-primary transition"
                    >
                      <Reply className="h-4 w-4" />
                      Reply
                    </button>
                  )}
                  {canUserModerate && (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(comment.id)
                          setEditContent(prev => ({ ...prev, [comment.id]: comment.content }))
                        }}
                        className="flex items-center gap-1 text-gray-400 hover:text-yellow-500 transition"
                      >
                        <Edit className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="flex items-center gap-1 text-gray-400 hover:text-red-500 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </>
                  )}
                  {comment.replies.length > 0 && (
                    <span className="text-gray-500">{comment.replies.length} replies</span>
                  )}
                </div>
              </>
            )}

            {/* Reply form */}
            {replyingTo === comment.id && (
              <div className="mt-3 space-y-2">
                <Textarea
                  placeholder="Write a reply..."
                  value={replyContent[comment.id] || ''}
                  onChange={e => setReplyContent(prev => ({ ...prev, [comment.id]: e.target.value }))}
                  rows={2}
                  className="bg-dark-bg border-dark-border"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleReplySubmit(comment.id)} disabled={!replyContent[comment.id]?.trim()}>
                    <Send className="mr-2 h-4 w-4" /> Reply
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setReplyingTo(null)}>Cancel</Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Render replies recursively */}
        {comment.replies.length > 0 && (
          <div className="ml-8 border-l-2 border-dark-border pl-4 space-y-4">
            {comment.replies.map(reply => renderComment(reply, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    )
  }

  const totalComments = flatComments.length

  return (
    <Card className="bg-dark-surface border-dark-border">
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          <h3 className="text-lg font-semibold">Comments ({totalComments})</h3>
        </div>

        {/* New comment form */}
        {session?.user ? (
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              rows={3}
              className="bg-dark-bg border-dark-border"
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={submitting || !newComment.trim()} size="sm">
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post
                  </>
                )}
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-gray-400">
            <a href="/login" className="text-primary hover:underline">Log in</a> to post a comment.
          </p>
        )}

        {/* Comments tree */}
        <div className="space-y-4">
          {totalComments === 0 ? (
            <p className="text-gray-400 text-center py-4">No comments yet. Be the first!</p>
          ) : (
            treeRoots.map(root => renderComment(root))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
