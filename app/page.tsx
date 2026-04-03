'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Video, Users, Zap, ShieldCheck } from 'lucide-react'
import { useI18n } from '@/lib/i18n-context'

export default function HomePage() {
  const { t } = useI18n()

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-dark-bg" />
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="text-primary">{t('home.heroTitle')}</span> Hub
          </h1>
          <p className="text-xl md:text-2xl mb-4 text-gray-300">
            {t('home.heroSubtitle')}
          </p>
          <p className="text-lg mb-8 text-gray-400">
            {t('home.heroDescription')}
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="bg-primary hover:bg-primary-hover text-white px-8 py-3 text-lg">
                {t('home.getStarted')}
              </Button>
            </Link>
            <Link href="/login?role=creator">
              <Button size="lg" variant="outline" className="px-8 py-3 text-lg border-primary text-primary hover:bg-primary hover:text-white">
                {t('home.createContent')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-12">{t('home.features')}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <FeatureCard
            icon={<Video className="w-8 h-8 text-primary" />}
            title={t('creatorStudio.createWithAI')}
            description={t('creatorStudio.aiModal.title')}
          />
          <FeatureCard
            icon={<Users className="w-8 h-8 text-primary" />}
            title={t('home.step3')}
            description={t('home.step3Desc')}
          />
          <FeatureCard
            icon={<Zap className="w-8 h-8 text-primary" />}
            title={t('home.step2')}
            description={t('home.step2Desc')}
          />
          <FeatureCard
            icon={<ShieldCheck className="w-8 h-8 text-primary" />}
            title="בטחון ופרטיות"
            description="התוכן נערך אוטומטית, אפשרויות אזהרות, וממשק ניהול בטוח."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-dark-surface">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">{t('home.howItWorks')}</h2>
          <div className="space-y-8">
            <Step number="1" title={t('home.step1')} description={t('home.step1Desc')} />
            <Step number="2" title={t('home.step2')} description={t('home.step2Desc')} />
            <Step number="3" title={t('home.step3')} description={t('home.step3Desc')} />
            <Step number="4" title={t('home.step4')} description={t('home.step4Desc')} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center">
        <h2 className="text-3xl font-bold mb-4">{t('dashboard.welcome')}?</h2>
        <p className="mb-8 text-gray-400">{t('home.heroSubtitle')}</p>
        <Link href="/login">
          <Button size="lg" className="bg-primary hover:bg-primary-hover text-white px-8 py-3 text-lg">
            {t('auth.register')}
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-dark-border text-center text-gray-500">
        <p>© 2026 AI Cinema Hub. Todos os direitos reservados.</p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-dark-surface p-6 rounded-lg border border-dark-border">
      {icon}
      <h3 className="text-xl font-semibold mt-4 mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  )
}

function Step({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold">
        {number}
      </div>
      <div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-gray-400">{description}</p>
      </div>
    </div>
  )
}
