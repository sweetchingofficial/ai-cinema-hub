'use client'

import Link from 'next/link'
import { useSession, signIn, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Video, User, LogOut, Globe, Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useI18n } from '@/lib/i18n-context'
import { useTheme } from '@/components/theme-provider'

export default function Navbar() {
  const { data: session, status } = useSession()
  const { t, locale, setLocale } = useI18n()
  const { theme, toggleTheme } = useTheme()

  return (
    <nav className="border-b border-dark-border bg-dark-bg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Video className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">{t('common.appName')}</span>
          </Link>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/feed" className="text-gray-300 hover:text-white transition">{t('nav.feed')}</Link>
            {session?.user?.role === 'CREATOR' || session?.user?.role === 'ADMIN' ? (
              <Link href="/creator-studio" className="text-gray-300 hover:text-white transition">{t('nav.creatorStudio')}</Link>
            ) : null}
            {session?.user?.role === 'ADMIN' && (
              <Link href="/admin" className="text-gray-300 hover:text-white transition">{t('nav.admin')}</Link>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="ml-2"
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            {/* Language Switcher */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLocale(locale === 'he' ? 'en' : 'he')}
              className="ml-2"
              title="Switch language"
            >
              <Globe className="h-4 w-4" />
            </Button>

            {/* Auth */}
            {status === 'loading' ? null : session ? (
              <>
                <Link href="/dashboard">
                  <Button variant="ghost" className="gap-2">
                    <User className="h-4 w-4" />
                    {session.user.name || session.user.email}
                  </Button>
                </Link>
                <Button variant="outline" onClick={() => signOut()} className="gap-2">
                  <LogOut className="h-4 w-4" />
                  {t('common.logout')}
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">{t('common.login')}</Button>
                </Link>
                <Link href="/register">
                  <Button>{t('common.signUp')}</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
