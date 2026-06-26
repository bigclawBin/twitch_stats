export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-white/[0.05] ${className}`}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-4 pb-20 sm:grid-cols-2 lg:grid-cols-4">
      <Skeleton className="h-44 sm:col-span-2 lg:col-span-4" />
      <Skeleton className="h-64 sm:col-span-2" />
      <Skeleton className="h-64 sm:col-span-2" />
      {Array.from({ length: 8 }).map((_, i) => (
        <Skeleton key={i} className="h-40" />
      ))}
    </div>
  )
}
