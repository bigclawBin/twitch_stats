import type { ReactNode } from 'react'
import { Reveal } from './Reveal'

export function GlassCard({
  className = '', children, strong = false,
}: {
  className?: string
  children: ReactNode
  strong?: boolean
}) {
  return <div className={`${strong ? 'glass-strong' : 'glass'} ${className}`}>{children}</div>
}

export function Section({
  title, subtitle, icon, right, className = '', bodyClass = '', children, delay = 0,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
  right?: ReactNode
  className?: string
  bodyClass?: string
  children: ReactNode
  delay?: number
}) {
  return (
    <Reveal delay={delay} className={className}>
      <div className="glass flex h-full flex-col p-5 sm:p-6">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="section-title flex items-center gap-2">
              {icon && <span className="text-xl leading-none">{icon}</span>}
              {title}
            </h2>
            {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </header>
        <div className={`min-h-0 flex-1 ${bodyClass}`}>{children}</div>
      </div>
    </Reveal>
  )
}
