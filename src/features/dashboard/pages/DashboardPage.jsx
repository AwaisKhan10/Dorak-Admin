import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/Card'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { RevenueChart } from '@/features/dashboard/components/RevenueChart'
import { ActivityList } from '@/features/dashboard/components/ActivityList'
import { PlayedGamesTable } from '@/features/dashboard/components/PlayedGamesTable'
import { chartRanges, gamePeriods } from '@/features/dashboard/data/mock'
import { dashboardApi } from '@/services/admin'

export function DashboardPage() {
  const [chartRange, setChartRange] = useState('30d')
  const [gamePeriod, setGamePeriod] = useState('week')
  const [stats, setStats] = useState([])
  const [series, setSeries] = useState([])
  const [activity, setActivity] = useState([])
  const [playedGames, setPlayedGames] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([
      dashboardApi.stats(),
      dashboardApi.activity(8),
      dashboardApi.topGames(),
    ]).then(([statsResult, activityResult, gamesResult]) => {
      if (cancelled) return
      if (statsResult.status === 'fulfilled') setStats(statsResult.value)
      if (activityResult.status === 'fulfilled') setActivity(activityResult.value)
      if (gamesResult.status === 'fulfilled') setPlayedGames(gamesResult.value)
      const failed = [statsResult, activityResult, gamesResult].find((result) => result.status === 'rejected')
      if (failed) setError(failed.reason?.message || 'Dashboard request failed')
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    dashboardApi.revenue(chartRange)
      .then((points) => {
        if (!cancelled) setSeries(points)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
    return () => {
      cancelled = true
    }
  }, [chartRange])

  return (
    <div className="dashboard">
      {error ? <p className="sync-banner">{error}</p> : null}
      <div className="stat-row">
        {stats.map((item) => (
          <StatCard key={item.id} label={item.label} value={item.value} />
        ))}
      </div>

      <div className="dashboard-mid">
        <Card className="chart-card">
          <div className="card-head">
            <h3>Dashboard</h3>
            <div className="segmented">
              {chartRanges.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={chartRange === item.id ? 'seg is-on' : 'seg'}
                  onClick={() => setChartRange(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <RevenueChart data={series} />
        </Card>

        <Card className="activity-card">
          <div className="card-head">
            <h3>Recent Activity</h3>
          </div>
          <ActivityList items={activity} />
        </Card>
      </div>

      <Card className="table-card">
        <div className="card-head">
          <h3>Most Played Games</h3>
          <div className="segmented">
            {gamePeriods.map((item) => (
              <button
                key={item.id}
                type="button"
                className={gamePeriod === item.id ? 'seg is-week' : 'seg'}
                onClick={() => setGamePeriod(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <PlayedGamesTable rows={playedGames} />
      </Card>
    </div>
  )
}
