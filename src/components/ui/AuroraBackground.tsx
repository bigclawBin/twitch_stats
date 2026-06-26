export function AuroraBackground({ accent = '#9146FF' }: { accent?: string }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="absolute -left-1/4 -top-1/3 h-[60vmax] w-[60vmax] rounded-full opacity-40 blur-3xl animate-aurora"
        style={{ background: `radial-gradient(circle, ${accent}, transparent 60%)` }}
      />
      <div
        className="absolute -right-1/4 top-1/2 h-[55vmax] w-[55vmax] rounded-full opacity-30 blur-3xl animate-aurora-slow"
        style={{ background: 'radial-gradient(circle, #22d3ee, transparent 60%)' }}
      />
      <div
        className="absolute bottom-[-25%] left-1/3 h-[50vmax] w-[50vmax] rounded-full opacity-25 blur-3xl animate-aurora"
        style={{ background: 'radial-gradient(circle, #ff4fd8, transparent 60%)' }}
      />
      <div className="absolute inset-0 opacity-50 bg-grid-faint [background-size:42px_42px]" />
    </div>
  )
}
