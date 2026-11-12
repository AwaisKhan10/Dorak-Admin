import { BarChart3, ArrowUp } from 'lucide-react'

export function StatCard({ label, value, change = '12% vs last month', hideTrend = false }) {
  return (
    <article className="stat-metric">
      <div className="stat-metric-top">
        <p>{label}</p>
        <span className="stat-chart-icon" aria-hidden="true">
          <BarChart3 size={15} strokeWidth={2.4} />
        </span>
      </div>
      <h2>{value}</h2>
      {hideTrend ? null : (
        <div className="stat-metric-foot">
          <span>{change}</span>
          <span className="trend-up" aria-hidden="true">
            <ArrowUp size={12} strokeWidth={2.6} />
          </span>
        </div>
      )}
    </article>
  )
}
