'use client'

import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Video, Plus, BarChart3 } from 'lucide-react'
import Link from 'next/link'

export default function DashboardPage() {
  const { data: session } = useSession()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Welcome, {session?.user?.name || 'User'}</h1>
        <div className="flex gap-2">
          {session?.user?.role === 'CREATOR' || session?.user?.role === 'ADMIN' ? (
            <Link href="/creator-studio">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Content
              </Button>
            </Link>
          ) : null}
          {session?.user?.role === 'ADMIN' && (
            <Link href="/admin">
              <Button variant="outline" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Admin Dashboard
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="My Videos" value="0" description="Total uploaded" />
        <StatCard title="Total Views" value="0" description="Across all content" />
        <StatCard title="Followers" value="0" description="People following you" />
        <StatCard title="Reports" value="0" description="Pending moderation" />
      </div>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Recent Content</h2>
        <div className="text-center py-12 bg-dark-surface rounded-lg border border-dark-border">
          <Video className="h-12 w-12 mx-auto mb-4 text-gray-500" />
          <p className="text-gray-400 mb-4">No videos uploaded yet.</p>
          {(session?.user?.role === 'CREATOR' || session?.user?.role === 'ADMIN') && (
            <Link href="/creator-studio">
              <Button>Upload your first video</Button>
            </Link>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/creator-studio">
            <Button variant="outline" className="w-full justify-start gap-2 h-20">
              <Plus className="h-6 w-6 text-primary" />
              <div className="text-left">
                <div className="font-semibold">Create Content</div>
                <div className="text-sm text-gray-400">Upload or generate with AI</div>
              </div>
            </Button>
          </Link>
          <Link href="/feed">
            <Button variant="outline" className="w-full justify-start gap-2 h-20">
              <Video className="h-6 w-6 text-primary" />
              <div className="text-left">
                <div className="font-semibold">Browse Feed</div>
                <div className="text-sm text-gray-400">Discover new content</div>
              </div>
            </Button>
          </Link>
          {session?.user?.role === 'ADMIN' && (
            <Link href="/admin">
              <Button variant="outline" className="w-full justify-start gap-2 h-20">
                <BarChart3 className="h-6 w-6 text-primary" />
                <div className="text-left">
                  <div className="font-semibold">Admin Panel</div>
                  <div className="text-sm text-gray-400">Manage platform</div>
                </div>
              </Button>
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}

function StatCard({ title, value, description }: { title: string; value: string; description: string }) {
  return (
    <div className="bg-dark-surface p-6 rounded-lg border border-dark-border">
      <div className="text-sm font-medium text-gray-400">{title}</div>
      <div className="text-3xl font-bold mt-2">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{description}</div>
    </div>
  )
}
