import { useEffect, useState } from 'react'
import { Activity, Gamepad2 } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Shimmer, StatCardsShimmer, DashboardShimmer } from '@/components/ui/Shimmer'
import { DataBody } from '@/components/ui/DataReady'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { RevenueChart } from '@/features/dashboard/components/RevenueChart'
import { ActivityList } from '@/features/dashboard/components/ActivityList'
import { PlayedGamesTable } from '@/features/dashboard/components/PlayedGamesTable'
import {
  chartRanges,
  fillBuckets,
  gamePeriodQuery,
  gamePeriods,
  gamesFromMatches,
  rangeQuery,
  seriesFromTransactions,
} from '@/features/dashboard/lib/filters'
import { useContent } from '@/features/content/context/ContentContext'
import { dashboardApi, transactionsApi } from '@/services/admin'
import { useLocale } from '@/i18n/locale'

export function DashboardPage() {
  const { t } = useLocale()
  const { games } = useContent()
  const [chartRange, setChartRange] = useState('30d')
  const [gamePeriod, setGamePeriod] = useState('week')
  const [stats, setStats] = useState([])
  const [series, setSeries] = useState(() => fillBuckets('30d'))
  const [activity, setActivity] = useState([])
  const [playedGames, setPlayedGames] = useState([])
  const [error, setError] = useState('')
  const [initialLoading, setInitialLoading] = useState(true)
  const [chartLoading, setChartLoading] = useState(false)
  const [activityLoading, setActivityLoading] = useState(true)
  const [gamesLoading, setGamesLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    setActivityLoading(true)
    dashboardApi.activity(6)
      .then((items) => {
        if (!cancelled) setActivity(Array.isArray(items) ? items.slice(0, 6) : [])
      })
      .catch(() => {
        if (!cancelled) setActivity([])
      })
      .finally(() => {
        if (!cancelled) setActivityLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    const query = rangeQuery(chartRange)
    setChartLoading(true)
    Promise.allSettled([
      dashboardApi.stats(query),
      dashboardApi.revenue(query),
    ]).then(async ([statsResult, revenueResult]) => {
      if (cancelled) return
      if (statsResult.status === 'fulfilled') setStats(statsResult.value)
      const apiSeries = revenueResult.status === 'fulfilled' ? revenueResult.value : []
      const hasApiValues = apiSeries.some((point) => Number(point.value) > 0)
      if (hasApiValues) {
        setSeries(fillBuckets(chartRange, apiSeries))
      } else {
        // Fallback only when revenue API is empty — keep the pull small.
        try {
          const transactions = await transactionsApi.list({
            limit: 40,
            from: query.from,
            to: query.to,
            range: chartRange,
          })
          if (cancelled) return
          if (transactions.length) setSeries(seriesFromTransactions(chartRange, transactions))
          else setSeries(fillBuckets(chartRange, apiSeries))
        } catch {
          if (!cancelled) setSeries(fillBuckets(chartRange, apiSeries))
        }
      }
      const failed = [statsResult, revenueResult].find((result) => result.status === 'rejected')
      setError(failed && !hasApiValues ? failed.reason?.message || 'Dashboard request failed' : '')
    }).finally(() => {
      if (!cancelled) {
        setChartLoading(false)
        setInitialLoading(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [chartRange])

  useEffect(() => {
    let cancelled = false
    const query = gamePeriodQuery(gamePeriod)
    setGamesLoading(true)

    ;(async () => {
      try {
        const apiGames = await dashboardApi.topGames(query)
        if (cancelled) return
        if (Array.isArray(apiGames) && apiGames.length) {
          setPlayedGames(apiGames)
          return
        }
        // Only fall back to matches when top-games is empty.
        const matches = await dashboardApi.matches({ limit: 40, ...query })
        if (cancelled) return
        setPlayedGames(gamesFromMatches(gamePeriod, matches, games))
      } catch {
        if (!cancelled) {
          try {
            const matches = await dashboardApi.matches({ limit: 40, ...query })
            if (!cancelled) setPlayedGames(gamesFromMatches(gamePeriod, matches, games))
          } catch {
            if (!cancelled) setPlayedGames([])
          }
        }
      } finally {
        if (!cancelled) setGamesLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [gamePeriod, games])

  if (initialLoading && !stats.length && chartLoading) {
    return <DashboardShimmer />
  }

  return (
    <div className="dashboard">
      {error ? <p className="sync-banner">{error}</p> : null}
      <div className="stat-row">
        {chartLoading && !stats.length ? (
          <StatCardsShimmer count={4} />
        ) : stats.length ? (
          stats.map((item) => (
            <StatCard key={item.id} label={item.label} value={item.value} />
          ))
        ) : (
          <EmptyState
            icon={Activity}
            title="No stats yet"
            description="Dashboard metrics will show once the API returns data."
            compact
          />
        )}
      </div>

      <div className="dashboard-mid">
        <Card className="chart-card">
          <div className="card-head">
            <h3>{t('Dashboard')}</h3>
            <div className="segmented" role="tablist" aria-label={t('Chart time range')}>
              {chartRanges.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={chartRange === item.id}
                  className={chartRange === item.id ? 'seg is-on' : 'seg'}
                  onClick={() => setChartRange(item.id)}
                  disabled={chartLoading}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>
          {chartLoading ? <Shimmer className="shimmer-chart" /> : <RevenueChart data={series} />}
        </Card>

        <Card className="activity-card">
          <div className="card-head">
            <h3>{t('Recent Activity')}</h3>
          </div>
          <DataBody
            loading={activityLoading}
            items={activity}
            emptyIcon={Activity}
            emptyTitle="No recent activity"
            emptyDescription="Admin actions and player events will appear here."
            shimmerRows={6}
          >
            <ActivityList items={activity} />
          </DataBody>
        </Card>
      </div>

      <Card className="table-card">
        <div className="card-head">
          <h3>{t('Most Played Games')}</h3>
          <div className="segmented" role="tablist" aria-label={t('Games time range')}>
            {gamePeriods.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={gamePeriod === item.id}
                className={gamePeriod === item.id ? 'seg is-on' : 'seg'}
                onClick={() => setGamePeriod(item.id)}
                disabled={gamesLoading}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
        </div>
        <DataBody
          loading={gamesLoading}
          items={playedGames}
          emptyIcon={Gamepad2}
          emptyTitle="No played games yet"
          emptyDescription="Once players start sessions, top games will show in this table."
        >
          <PlayedGamesTable rows={playedGames} />
        </DataBody>
      </Card>
    </div>
  )
}
