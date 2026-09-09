import { BarChart3, ArrowUp } from 'lucide-react'

export function StatCard({ label, value, hideTrend = false }) {
  return (
    <article className="stat-metric">
      <div className="stat-metric-top">
        <p>{label}</p>
        <span className="stat-chart-icon">
          <BarChart3 size={16} />
        </span>
      </div>
      <h2>{value}</h2>
      {hideTrend ? null : (
        <div className="stat-metric-foot">
          <span>12% vs last month</span>
          <span className="trend-up">
            <ArrowUp size={12} />
          </span>
        </div>
      )}
    </article>
  )
}
