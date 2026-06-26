import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { ChannelStats } from '../types'
import { Section } from './ui/Card'

export function RoastBox({ stats, delay = 0 }: { stats: ChannelStats; delay?: number }) {
  const roasts = stats.roasts.length ? stats.roasts : ['Идеально сбалансированный канал. Подозрительно нормальный. 👀']
  const [i, setI] = useState(0)
  const current = roasts[i % roasts.length]

  return (
    <Section
      title="Роаст и похвала"
      subtitle="Сгенерировано, с любовью и сарказмом"
      icon="🔥"
      delay={delay}
      right={
        <button
          onClick={() => setI((v) => v + 1)}
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
        >
          Ещё →
        </button>
      }
    >
      <div className="grid min-h-[96px] place-items-center rounded-2xl bg-gradient-to-br from-twitch/10 to-accent-pink/10 p-5">
        <AnimatePresence mode="wait">
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="text-center font-display text-lg font-medium text-white"
          >
            “{current}”
          </motion.p>
        </AnimatePresence>
      </div>
    </Section>
  )
}
