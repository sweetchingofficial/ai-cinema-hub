'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Video, Upload, Sparkles, Plus, X } from 'lucide-react'
import AIGeneratorModal from '@/components/ai-generator-modal'
import { toast } from 'sonner' // Assuming we'll add sonner later

export default function CreatorStudioPage() {
  const { data: session } = useSession()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<'MOVIE' | 'SERIES'>('MOVIE')
  const [genre, setGenre] = useState<string[]>([])
  const [warnings, setWarnings] = useState({
    adult: false,
    violence: false,
    language: false
  })
  const [episodes, setEpisodes] = useState<{ number: number; title: string; description?: string }[]>([])
  const [showEpisodeForm, setShowEpisodeForm] = useState(false)
  const [newEpisode, setNewEpisode] = useState({ number: 1, title: '', description: '' })
  const [aiModalOpen, setAiModalOpen] = useState(false)
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState('')

  const genres = ['Action', 'Drama', 'Comedy', 'Sci-Fi', 'Horror', 'Romance', 'Documentary', 'Thriller', 'Animation', 'Fantasy']

  const addEpisode = () => {
    if (newEpisode.title) {
      setEpisodes([...episodes, { ...newEpisode, number: episodes.length + 1 }])
      setNewEpisode({ number: episodes.length + 2, title: '', description: '' })
      setShowEpisodeForm(false)
    }
  }

  const removeEpisode = (index: number) => {
    setEpisodes(episodes.filter((_, i) => i !== index))
  }

  const toggleGenre = (g: string) => {
    setGenre(genre.includes(g) ? genre.filter(x => x !== g) : [...genre, g])
  }

  const handleSubmit = async () => {
    if (!title) return alert('Title is required')
    if (!session?.user) return alert('You must be logged in')

    const res = await fetch('/api/videos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        description,
        type,
        genre,
        warnings: Object.keys(warnings).filter(k => warnings[k as keyof typeof warnings]),
        isAI: false
      })
    })

    if (res.ok) {
      const video = await res.json()
      // Upload episodes if any
      for (const ep of episodes) {
        await fetch('/api/episodes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videoId: video.id,
            ...ep,
            videoUrl: '' // TODO: upload file first
          })
        })
      }
      toast.success('Content published successfully!')
      // Reset form
      setTitle('')
      setDescription('')
      setEpisodes([])
      setGenre([])
      setWarnings({ adult: false, violence: false, language: false })
    } else {
      toast.error('Failed to publish')
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Creator Studio</h1>
        <Button onClick={() => setAiModalOpen(true)} className="gap-2">
          <Sparkles className="h-4 w-4" />
          Create with AI
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upload Content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Movie or series title"
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your content..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={(v: any) => setType(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MOVIE">Movie</SelectItem>
                  <SelectItem value="SERIES">Series</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Genres</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {genres.map(g => (
                  <Button
                    key={g}
                    variant={genre.includes(g) ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleGenre(g)}
                  >
                    {g}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <Label>Content Warnings (required if applicable)</Label>
            <div className="flex gap-6 mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adult"
                  checked={warnings.adult}
                  onCheckedChange={(c) => setWarnings(w => ({ ...w, adult: c as boolean }))}
                />
                <Label htmlFor="adult">Adult Content</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="violence"
                  checked={warnings.violence}
                  onCheckedChange={(c) => setWarnings(w => ({ ...w, violence: c as boolean }))}
                />
                <Label htmlFor="violence">Violence</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="language"
                  checked={warnings.language}
                  onCheckedChange={(c) => setWarnings(w => ({ ...w, language: c as boolean }))}
                />
                <Label htmlFor="language">Strong Language</Label>
              </div>
            </div>
          </div>

          {type === 'SERIES' && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Episodes</Label>
                <Button size="sm" variant="outline" onClick={() => setShowEpisodeForm(!showEpisodeForm)} className="gap-1">
                  <Plus className="h-3 w-3" /> Add Episode
                </Button>
              </div>

              {showEpisodeForm && (
                <div className="border border-dark-border rounded p-4 mb-4 space-y-2">
                  <Input
                    placeholder="Episode title"
                    value={newEpisode.title}
                    onChange={(e) => setNewEpisode({ ...newEpisode, title: e.target.value })}
                  />
                  <Textarea
                    placeholder="Episode description (optional)"
                    value={newEpisode.description}
                    onChange={(e) => setNewEpisode({ ...newEpisode, description: e.target.value })}
                    rows={2}
                  />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={addEpisode}>Add</Button>
                    <Button size="sm" variant="ghost" onClick={() => setShowEpisodeForm(false)}>Cancel</Button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {episodes.map((ep, i) => (
                  <div key={i} className="flex items-center justify-between bg-dark-surface p-2 rounded">
                    <span>Ep {ep.number}: {ep.title}</span>
                    <Button size="sm" variant="ghost" onClick={() => removeEpisode(i)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-2 border-dashed border-dark-border rounded-lg p-8 text-center">
            <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p className="text-gray-400">
              Drag and drop video files here, or click to browse
            </p>
            <p className="text-sm text-gray-500 mt-2">
              (In a real implementation, you'd integrate Cloudinary upload here)
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button onClick={handleSubmit}>Publish</Button>
          </div>
        </CardContent>
      </Card>

      <AIGeneratorModal
        open={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        onSuccess={(url) => {
          setTitle('AI Generated Video')
          setDescription('Generated via AI prompt')
          setGeneratedVideoUrl(url)
        }}
      />
    </div>
  )
}
