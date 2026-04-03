'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch' // we'll create this
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    aiGeneratorEnabled: true,
    requireContentWarnings: true,
    autoModerateReports: false,
    maxUploadSize: 500 * 1024 * 1024,
    allowedFormats: ['mp4', 'mov', 'avi', 'mkv']
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/admin/settings')
      .then(res => res.json())
      .then(data => setSettings(data))
  }, [])

  const saveSettings = async () => {
    setLoading(true)
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    })
    if (res.ok) {
      toast.success('Settings saved')
    } else {
      toast.error('Failed to save settings')
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Platform Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>AI Integration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="ai-enabled">Enable AI Video Generator</Label>
              <p className="text-sm text-gray-400">Allow creators to generate videos using AI</p>
            </div>
            <Switch
              id="ai-enabled"
              checked={settings.aiGeneratorEnabled}
              onCheckedChange={(c) => setSettings(s => ({ ...s, aiGeneratorEnabled: c }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Content Moderation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="warnings-required">Require Content Warnings</Label>
              <p className="text-sm text-gray-400">Force creators to select appropriate warnings</p>
            </div>
            <Switch
              id="warnings-required"
              checked={settings.requireContentWarnings}
              onCheckedChange={(c) => setSettings(s => ({ ...s, requireContentWarnings: c }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="auto-moderate">Auto-Moderate Reports</Label>
              <p className="text-sm text-gray-400">Automatically dismiss low-severity reports</p>
            </div>
            <Switch
              id="auto-moderate"
              checked={settings.autoModerateReports}
              onCheckedChange={(c) => setSettings(s => ({ ...s, autoModerateReports: c }))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upload Limits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="max-size">Max Upload Size (bytes)</Label>
            <Input
              id="max-size"
              type="number"
              value={settings.maxUploadSize}
              onChange={(e) => setSettings(s => ({ ...s, maxUploadSize: parseInt(e.target.value) }))}
            />
          </div>
          <div>
            <Label>Allowed Formats</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {settings.allowedFormats.map(fmt => (
                <span key={fmt} className="bg-dark-surface px-2 py-1 rounded text-sm">
                  {fmt}
                </span>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={saveSettings} disabled={loading}>
          {loading ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </div>
  )
}
