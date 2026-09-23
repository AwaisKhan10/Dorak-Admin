import { Shimmer } from '@/components/ui/Shimmer'

export function BootScreen({ label = 'Loading Dorak Admin...' }) {
  return (
    <div className="boot-screen">
      <img src="/logo.png" alt="" width={56} height={56} />
      <p>{label}</p>
      <div className="boot-shimmer" aria-hidden="true">
        <Shimmer className="shimmer-line shimmer-w-60" />
        <Shimmer className="shimmer-line shimmer-w-40" />
        <Shimmer className="shimmer-line shimmer-w-50" />
      </div>
    </div>
  )
}
