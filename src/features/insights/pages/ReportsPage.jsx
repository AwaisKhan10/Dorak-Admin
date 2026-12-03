import { useEffect, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { BarChart3 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { DashboardShimmer } from '@/components/ui/Shimmer'
import { DataBody } from '@/components/ui/DataReady'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { RevenueChart } from '@/features/dashboard/components/RevenueChart'
import { dashboardApi } from '@/services/admin'
import { mapChartSeries, mapStats } from '@/services/admin/mappers'

function RankCard({ title, rows, loading = false }) {
  const list = Array.isArray(rows) ? rows : []
  return (
    <Card>
      <div className="card-head">
        <h3>{title}</h3>
      </div>
      <DataBody
        loading={loading}
        items={list}
        emptyIcon={BarChart3}
        emptyTitle="No data yet"
        emptyDescription={`${title} will appear once enough sessions are recorded.`}
        shimmerRows={4}
      >
        <ul className="rank-list">
          {list.slice(0, 6).map((item, index) => (
            <li key={`${title}-${item.id || index}`}>
              <span>{item.name || item.game || item.label || '—'}</span>
              <strong>{item.sessions ?? item.plays ?? item.count ?? item.value ?? 0}</strong>
            </li>
          ))}
        </ul>
      </DataBody>
    </Card>
  )
}

export function ReportsPage() {
  const [stats, setStats] = useState([])
  const [series, setSeries] = useState([])
  const [reports, setReports] = useState({})
  const [summary, setSummary] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.all([
      dashboardApi.stats(),
      dashboardApi.revenue('30d'),
      dashboardApi.reports(),
      dashboardApi.reportsSummary(),
    ])
      .then(([nextStats, nextSeries, nextReports, nextSummary]) => {
        if (cancelled) return
        setStats(nextStats.length ? nextStats : mapStats(nextReports))
        setSeries(nextSeries.length ? nextSeries : mapChartSeries(nextReports.revenue || nextReports.series))
        setReports(nextReports)
        setSummary(nextSummary)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const commerce = summary.commerce || reports.commerce || {
    purchases: reports.purchaseTransactions,
    gifts: reports.giftTransactions,
    coupons: reports.activeCoupons,
    savings: 0,
  }
  const seasons = Array.isArray(summary.seasons)
    ? summary.seasons
    : Array.isArray(reports.seasons)
      ? reports.seasons
      : []

  if (loading) return <DashboardShimmer />

  return (
    <div className="page reports-page">
      {error ? <p className="sync-banner">{error}</p> : null}
      <div className="toolbar">
        <Button>Last 30 days</Button>
      </div>

      <div className="stat-row">
        {stats.map((item) => (
          <StatCard key={item.id} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="dashboard-mid">
        <Card className="chart-card">
          <div className="card-head">
            <h3><Tx>Sessions</Tx></h3>
          </div>
          <RevenueChart data={series} />
        </Card>
        <Card className="chart-card">
          <div className="card-head">
            <h3><Tx>Revenue Over Time</Tx></h3>
          </div>
          <RevenueChart data={series} />
        </Card>
      </div>

      <div className="rank-grid">
        <RankCard title="Top Games" rows={reports.topGames || reports.games} loading={loading} />
        <RankCard title="Top Lineups" rows={reports.topLineups || reports.lineups} loading={loading} />
        <RankCard title="Top Helpers" rows={reports.topHelpers || reports.helpers} loading={loading} />
        <RankCard title="Top Game Modes" rows={reports.topModes || reports.gameModes} loading={loading} />
      </div>

      <div className="dashboard-mid">
        <Card>
          <h3 className="card-title">Commerce Summary</h3>
          <ul className="summary-list">
            <li><span>Total purchases</span><strong>{commerce.purchases ?? commerce.totalPurchases ?? 0}</strong></li>
            <li><span>Gifts sent</span><strong>{commerce.gifts ?? commerce.giftsSent ?? 0}</strong></li>
            <li><span>Coupon redemptions</span><strong>{commerce.coupons ?? commerce.redemptions ?? 0}</strong></li>
            <li><span>Total coupon savings</span><strong>{commerce.savings ?? commerce.couponSavings ?? 0}</strong></li>
          </ul>
        </Card>
        <Card>
          <h3 className="card-title">Most Active Seasons</h3>
          <ul className="summary-list">
            {(Array.isArray(seasons) && seasons.length) ? seasons.slice(0, 4).map((item) => (
              <li key={item.id || item.name}>
                <span>{item.name}</span>
                <strong>{item.sessions ?? item.count ?? 0} sessions</strong>
              </li>
            )) : (
              <EmptyState
                icon={BarChart3}
                title="No season activity"
                description="Active seasons will appear here once players start sessions."
                compact
              />
            )}
          </ul>
        </Card>
      </div>
    </div>
  )
}
