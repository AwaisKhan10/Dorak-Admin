import { ArrowUp } from 'lucide-react'

export function PlayedGamesTable({ rows }) {
  return (
    <div className="games-table-wrap">
      <table className="games-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Game</th>
            <th>Category</th>
            <th>Sessions</th>
            <th>Trend</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((row) => (
            <tr key={row.id}>
              <td>{row.rank}</td>
              <td>{row.game}</td>
              <td>{row.category || '—'}</td>
              <td>{Number(row.sessions).toLocaleString('en-US')}</td>
              <td>
                <span className="trend-cell">
                  <ArrowUp size={14} strokeWidth={2.6} /> {row.trend ?? 0}%
                </span>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan={5} className="empty-copy">No games played in this period.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
