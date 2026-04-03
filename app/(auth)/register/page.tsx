'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Video, Globe } from 'lucide-react'
import { useI18n } from '@/lib/i18n-context'

export default function RegisterPage() {
  const router = useRouter()
  const { t, locale, setLocale } = useI18n()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    })

    if (res.ok) {
      const signInRes = await signIn('credentials', {
        email,
        password,
        redirect: false
      })
      if (signInRes?.ok) {
        router.push('/dashboard')
      } else {
        router.push('/login')
      }
    } else {
      const data = await res.json()
      setError(data.error || t('common.error'))
    }
    setLoading(false)
  }

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <Video className="h-12 w-12 text-primary mx-auto mb-4" />
        <h1 className="text-2xl font-bold">{t('common.appName')}</h1>
        <p className="text-gray-400 mt-2">{t('auth.register')}</p>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocale(locale === 'he' ? 'en' : 'he')}
          className="mt-2"
        >
          <Globe className="h-4 w-4 mr-2" />
          {locale === 'he' ? 'English' : 'עברית'}
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-red-500 text-sm">{error}</p>}

        <div>
          <Label htmlFor="name">{t('common.name')}</Label>
          <Input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="email">{t('common.email')}</Label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <Label htmlFor="password">{t('common.password')}</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t('common.loading') : t('auth.register')}
        </Button>
      </form>

      <div className="mt-6 text-center text-sm">
        <p className="text-gray-400">
          {t('auth.hasAccount')}{' '}
          <Link href="/login" className="text-primary hover:underline">
            {t('auth.signIn')}
          </Link>
        </p>
      </div>

      <div className="mt-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
        >
          {t('auth.signInWithGoogle')}
        </Button>
      </div>
    </div>
  )
}
