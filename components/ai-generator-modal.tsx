'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AIGeneratorModalProps {
  open: boolean
  onClose: () => void
  onSuccess: (videoUrl: string) => void
}

export default function AIGeneratorModal({ open, onClose, onSuccess }: AIGeneratorModalProps) {
  const [prompt, setPrompt] = useState('')
  const [duration, setDuration] = useState('5')
  const [style, setStyle] = useState('cinematic')
  const [aspectRatio, setAspectRatio] = useState('16:9')
  const [isGenerating, setIsGenerating] = useState(false)
  const [warnings, setWarnings] = useState({
    adult: false,
    violence: false,
    language: false
  })

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    setIsGenerating(true)

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, duration, style, aspectRatio })
      })
      const data = await res.json()
      if (data.success) {
        onSuccess(data.videoUrl)
        onClose()
      } else {
        alert('Generation failed: ' + data.error)
      }
    } catch (error) {
      alert('Error generating video')
    } finally {
      setIsGenerating(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="bg-dark-surface border border-dark-border rounded-lg max-w-2xl w-full p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <X className="h-6 w-6" />
        </button>

        <h2 className="text-2xl font-bold mb-4">צור וידאו עם AI</h2>

        <div className="space-y-4">
          <div>
            <Label htmlFor="prompt">תיאור הווידאו (Prompt)</Label>
            <Textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="לדוגמה: רצה ש allegations על רמהixa favorita enero עדkeitas..."
              className="mt-1"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>משך (שניות)</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue placeholder="Duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 sec</SelectItem>
                  <SelectItem value="10">10 sec</SelectItem>
                  <SelectItem value="15">15 sec</SelectItem>
                  <SelectItem value="30">30 sec</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>סגנון</Label>
              <Select value={style} onValueChange={setStyle}>
                <SelectTrigger>
                  <SelectValue placeholder="Style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cinematic">Cinematic</SelectItem>
                  <SelectItem value="anime">Anime</SelectItem>
                  <SelectItem value="realistic">Realistic</SelectItem>
                  <SelectItem value="cartoon">Cartoon</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>יחס גובה</Label>
              <Select value={aspectRatio} onValueChange={setAspectRatio}>
                <SelectTrigger>
                  <SelectValue placeholder="Aspect" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="16:9">16:9</SelectItem>
                  <SelectItem value="9:16">9:16</SelectItem>
                  <SelectItem value="1:1">1:1</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>אזהרות תוכן</Label>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adult"
                  checked={warnings.adult}
                  onCheckedChange={(c) => setWarnings(w => ({ ...w, adult: c as boolean }))}
                />
                <Label htmlFor="adult">תוכן для взрослых</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="violence"
                  checked={warnings.violence}
                  onCheckedChange={(c) => setWarnings(w => ({ ...w, violence: c as boolean }))}
                />
                <Label htmlFor="violence">אלימות</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="language"
                  checked={warnings.language}
                  onCheckedChange={(c) => setWarnings(w => ({ ...w, language: c as boolean }))}
                />
                <Label htmlFor="language">שפה מ�fur vulgar</Label>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline" onClick={onClose}>ביטול</Button>
            <Button onClick={handleGenerate} disabled={isGenerating || !prompt.trim()}>
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  מייצר...
                </>
              ) : (
                'צור וידאו'
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
