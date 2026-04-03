'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Locale = 'he' | 'en'
type Translations = Record<string, string | Record<string, any>>

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, params?: Record<string, string>) => string
  dir: 'rtl' | 'ltr'
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

let translationsCache: Record<Locale, Translations> = {}

async function loadTranslations(locale: Locale): Promise<Translations> {
  if (translationsCache[locale]) {
    return translationsCache[locale]
  }

  const res = await fetch(`/locales/${locale}.json`)
  if (!res.ok) {
    console.error(`Failed to load ${locale} translations`)
    return {}
  }
  const data = await res.json()
  translationsCache[locale] = data
  return data
}

function flatten(obj: Record<string, any>, prefix = ''): Record<string, string> {
  return Object.keys(obj).reduce((acc, key) => {
    const prefixedKey = prefix ? `${prefix}.${key}` : key
    if (typeof obj[key] === 'object' && obj[key] !== null) {
      Object.assign(acc, flatten(obj[key], prefixedKey))
    } else {
      acc[prefixedKey] = obj[key]
    }
    return acc
  }, {} as Record<string, string>)
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('he')
  const [dict, setDict] = useState<Record<string, string>>({})
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('locale') as Locale
    const initial = stored && (stored === 'he' || stored === 'en') ? stored : 'he'
    setLocaleState(initial)
  }, [])

  useEffect(() => {
    loadTranslations(locale).then(data => {
      setDict(flatten(data))
      localStorage.setItem('locale', locale)
      // Update HTML dir attribute
      document.documentElement.dir = locale === 'he' ? 'rtl' : 'ltr'
      document.documentElement.lang = locale
    }).finally(() => setLoaded(true))
  }, [locale])

  const setLocale = (newLoc: Locale) => {
    setLocaleState(newLoc)
  }

  const t = (key: string, params?: Record<string, string>): string => {
    let translation = dict[key] || key
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        translation = translation.replace(`{${k}}`, v)
      })
    }
    return translation
  }

  const dir = locale === 'he' ? 'rtl' : 'ltr'

  if (!loaded) return null // or a loader

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, dir }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider')
  }
  return context
}
