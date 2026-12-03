import { useEffect, useState } from 'react'
import { Tx } from '@/components/ui/Tx'
import { BarChart3 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { DashboardShimmer, Shimmer } from '@/components/ui/Shimmer'
import { DataBody } from '@/components/ui/DataReady'
import { TextField } from '@/components/ui/Fields'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { RevenueChart } from '@/features/dashboard/components/RevenueChart'
import { dashboardApi } from '@/services/admin'
import { mapChartSeries, mapStats } from '@/services/admin/mappers'
import { fillBuckets, reportRangeQuery, reportRanges } from '@/features/dashboard/lib/filters'
import { useLocale } from '@/i18n/locale'

function RankCard({ title, rows, loading = false }) {
  const { t } = useLocale()
  const list = Array.isArray(rows) ? rows : []
  return (
    <Card>
      <div className="card-head">
        <h3>{t(title)}</h3>
      </div>
      <DataBody
        loading={loading}
        items={list}
        emptyIcon={BarChart3}
        emptyTitle="No data yet"
        emptyDescription={t('{{title}} will appear once enough sessions are recorded.', { title: t(title) })}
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
  const { t } = useLocale()
  const [range, setRange] = useState('30d')
  const [customFrom, setCustomFrom] = useState('')
  const [customTo, setCustomTo] = useState('')
  const [stats, setStats] = useState([])
  const [series, setSeries] = useState([])
  const [reports, setReports] = useState({})
  const [summary, setSummary] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (range === 'custom' && (!customFrom || !customTo)) {
      setLoading(false)
      return undefined
    }

    let cancelled = false
    setLoading(true)
    setError('')
    const query = reportRangeQuery(range, customFrom, customTo)
    const chartRangeId = range === 'custom' ? '30d' : range

    Promise.all([
      dashboardApi.stats(query),
      dashboardApi.revenue(query),
      dashboardApi.reports(query),
      dashboardApi.reportsSummary(query),
    ])
      .then(([nextStats, nextSeries, nextReports, nextSummary]) => {
        if (cancelled) return
        setStats(nextStats.length ? nextStats : mapStats(nextReports))
        const rawSeries = nextSeries.length
          ? nextSeries
          : mapChartSeries(nextReports.revenue || nextReports.series)
        setSeries(
          range === 'custom'
            ? rawSeries.map((point) => ({
              label: point.label || point.date || '',
              value: Number(point.value ?? point.amount ?? 0) || 0,
            }))
            : fillBuckets(chartRangeId, rawSeries.map((point) => ({
              ...point,
              value: point.value ?? point.amount ?? 0,
              date: point.date || point.label,
            }))),
        )
        setReports(nextReports)
        setSummary(nextSummary)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || t('Unable to load reports'))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [range, customFrom, customTo, t])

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

  if (loading && !stats.length) return <DashboardShimmer />

  return (
    <div className="page reports-page">
      {error ? <p className="sync-banner">{error}</p> : null}
      <div className="toolbar reports-toolbar">
        <div className="segmented" role="tablist" aria-label={t('Report time range')}>
          {reportRanges.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={range === item.id}
              className={range === item.id ? 'seg is-on' : 'seg'}
              onClick={() => setRange(item.id)}
              disabled={loading}
            >
              {t(item.label)}
            </button>
          ))}
        </div>
        {range === 'custom' ? (
          <div className="custom-range-fields">
            <TextField
              type="date"
              value={customFrom}
              onChange={(event) => setCustomFrom(event.target.value)}
              aria-label={t('Start Date')}
            />
            <TextField
              type="date"
              value={customTo}
              onChange={(event) => setCustomTo(event.target.value)}
              aria-label={t('End Date')}
            />
          </div>
        ) : null}
      </div>

      {range === 'custom' && (!customFrom || !customTo) ? (
        <EmptyState
          icon={BarChart3}
          title="Pick a custom date range"
          description="Choose start and end dates to load reports."
          compact
        />
      ) : (
        <>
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
              {loading ? <Shimmer className="shimmer-chart" /> : <RevenueChart data={series} />}
            </Card>
            <Card className="chart-card">
              <div className="card-head">
                <h3><Tx>Revenue Over Time</Tx></h3>
              </div>
              {loading ? <Shimmer className="shimmer-chart" /> : <RevenueChart data={series} />}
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
              <h3 className="card-title">{t('Commerce Summary')}</h3>
              <ul className="summary-list">
                <li><span>{t('Total purchases')}</span><strong>{commerce.purchases ?? commerce.totalPurchases ?? 0}</strong></li>
                <li><span>{t('Gifts sent')}</span><strong>{commerce.gifts ?? commerce.giftsSent ?? 0}</strong></li>
                <li><span>{t('Coupon redemptions')}</span><strong>{commerce.coupons ?? commerce.redemptions ?? 0}</strong></li>
                <li><span>{t('Total coupon savings')}</span><strong>{commerce.savings ?? commerce.couponSavings ?? 0}</strong></li>
              </ul>
            </Card>
            <Card>
              <h3 className="card-title">{t('Most Active Seasons')}</h3>
              <ul className="summary-list">
                {(Array.isArray(seasons) && seasons.length) ? seasons.slice(0, 4).map((item) => (
                  <li key={item.id || item.name}>
                    <span>{item.name}</span>
                    <strong>{item.sessions ?? item.count ?? 0} {t('sessions')}</strong>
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
        </>
      )}
    </div>
  )
}
