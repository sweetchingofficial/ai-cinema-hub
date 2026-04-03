'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Loader2, Save } from 'lucide-react'
import { toast } from 'sonner'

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
  email: string
  image: string | null
  bio: string | null
  location: string | null
  website: string | null
  socialLinks: SocialLinks | null
  isProfilePublic: boolean
}

export default function ProfileSettingsPage() {
  const { data: session, status } = useSession()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    bio: '',
    location: '',
    website: '',
    socialLinks: { twitter: '', youtube: '', instagram: '' },
    isProfilePublic: true,
  })

  useEffect(() => {
    if (status === 'authenticated' && session?.user?.id) {
      fetch(`/api/users/${session.user.id}`)
        .then(res => res.json())
        .then(data => {
          if (data.user) {
            setUser(data.user)
            setForm({
              bio: data.user.bio || '',
              location: data.user.location || '',
              website: data.user.website || '',
              socialLinks: data.user.socialLinks || { twitter: '', youtube: '', instagram: '' },
              isProfilePublic: data.user.isProfilePublic,
            })
          }
        })
        .catch(() => toast.error('Failed to load profile'))
        .finally(() => setLoading(false))
    } else if (status === 'unauthenticated') {
      setLoading(false)
    }
  }, [status, session])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session?.user?.id) return

    setSaving(true)
    try {
      const res = await fetch(`/api/users/${session.user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          socialLinks: Object.fromEntries(
            Object.entries(form.socialLinks).filter(([_, v]) => v.trim() !== '')
          ),
        }),
      })
      if (!res.ok) throw new Error('Update failed')
      toast.success('Profile updated successfully')
    } catch (err) {
      toast.error('Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (!session || status === 'unauthenticated') {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <Card>
          <CardHeader>
            <CardTitle>Unauthorized</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-400">You must be logged in to edit your profile.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={form.bio}
                  onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
                  placeholder="Write something about yourself..."
                  rows={3}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  placeholder="City, Country"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={form.website}
                  onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                  placeholder="https://yourwebsite.com"
                />
              </div>

              <div className="grid gap-3">
                <Label>Social Links</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="twitter">Twitter</Label>
                    <Input
                      id="twitter"
                      value={form.socialLinks.twitter}
                      onChange={e => setForm(f => ({
                        ...f,
                        socialLinks: { ...f.socialLinks, twitter: e.target.value }
                      }))}
                      placeholder="username"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="youtube">YouTube</Label>
                    <Input
                      id="youtube"
                      value={form.socialLinks.youtube}
                      onChange={e => setForm(f => ({
                        ...f,
                        socialLinks: { ...f.socialLinks, youtube: e.target.value }
                      }))}
                      placeholder="channel name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      value={form.socialLinks.instagram}
                      onChange={e => setForm(f => ({
                        ...f,
                        socialLinks: { ...f.socialLinks, instagram: e.target.value }
                      }))}
                      placeholder="username"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="publicProfile">Public Profile</Label>
                <Switch
                  id="publicProfile"
                  checked={form.isProfilePublic}
                  onCheckedChange={checked => setForm(f => ({ ...f, isProfilePublic: checked }))}
                />
              </div>
              <p className="text-sm text-gray-400">
                When enabled, your profile will be visible to other users.
              </p>
            </div>

            <Button type="submit" disabled={saving} className="w-full">
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
