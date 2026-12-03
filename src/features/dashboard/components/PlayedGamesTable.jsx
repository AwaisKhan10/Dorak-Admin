import { ArrowUp } from 'lucide-react'
import { Tx } from '@/components/ui/Tx'
import { useLocale } from '@/i18n/locale'

export function PlayedGamesTable({ rows }) {
  const { t, locale } = useLocale()
  return (
    <div className="games-table-wrap">
      <table className="games-table">
        <thead>
          <tr>
            <th><Tx>#</Tx></th>
            <th>{t('Game')}</th>
            <th>{t('Category')}</th>
            <th>{t('Sessions')}</th>
            <th>{t('Trend')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row) => (
            <tr key={row.id}>
              <td>{row.rank}</td>
              <td>{row.game}</td>
              <td>{row.category || '—'}</td>
              <td>{Number(row.sessions).toLocaleString(locale === 'ar' ? 'ar' : 'en-US')}</td>
              <td>
                <span className="trend-cell">
                  <ArrowUp size={14} strokeWidth={2.6} /> {row.trend ?? 0}%
                </span>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan={5} className="empty-copy">{t('No games played in this period.')}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
