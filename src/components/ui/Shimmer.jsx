function range(count) {
  return Array.from({ length: count }, (_, index) => index)
}

/** Base shimmer bone */
export function Shimmer({ className = '', style, ...props }) {
  return <span className={`shimmer ${className}`.trim()} style={style} aria-hidden="true" {...props} />
}

export function StatCardsShimmer({ count = 4 }) {
  return (
    <div className="stat-row" aria-busy="true" aria-label="Loading stats">
      {range(count).map((index) => (
        <div key={index} className="stat-card card shimmer-card">
          <Shimmer className="shimmer-line shimmer-w-40" />
          <Shimmer className="shimmer-line shimmer-w-60 shimmer-lg" />
          <Shimmer className="shimmer-line shimmer-w-30" />
        </div>
      ))}
    </div>
  )
}

export function TableShimmer({
  columns = 5,
  rows = 6,
  showToolbar = true,
}) {
  return (
    <div className="page" aria-busy="true" aria-label="Loading data">
      {showToolbar ? (
        <div className="toolbar shimmer-toolbar">
          <Shimmer className="shimmer-line shimmer-toolbar-search" />
          <Shimmer className="shimmer-pill" />
          <Shimmer className="shimmer-pill" />
          <Shimmer className="shimmer-btn" />
        </div>
      ) : null}
      <section className="table-card card">
        <table className="data-table">
          <thead>
            <tr>
              {range(columns).map((index) => (
                <th key={index}>
                  <Shimmer className="shimmer-line shimmer-w-50" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {range(rows).map((row) => (
              <tr key={row}>
                {range(columns).map((col) => (
                  <td key={col}>
                    <Shimmer
                      className={`shimmer-line ${col === 0 ? 'shimmer-w-70' : 'shimmer-w-40'}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

export function CardGridShimmer({ count = 6 }) {
  return (
    <div className="media-grid" aria-busy="true" aria-label="Loading cards">
      {range(count).map((index) => (
        <div key={index} className="media-card card shimmer-card">
          <Shimmer className="shimmer-thumb" />
          <Shimmer className="shimmer-line shimmer-w-70" />
          <Shimmer className="shimmer-line shimmer-w-40" />
        </div>
      ))}
    </div>
  )
}

export function CategoriesShimmer() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading categories">
      <div className="toolbar shimmer-toolbar">
        <Shimmer className="shimmer-line shimmer-toolbar-search" />
        <Shimmer className="shimmer-pill" />
        <Shimmer className="shimmer-pill" />
        <Shimmer className="shimmer-btn" />
      </div>
      <div className="category-list">
        {range(4).map((index) => (
          <div key={index} className="category-block card shimmer-card">
            <div className="category-head" style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 16 }}>
              <Shimmer className="shimmer-avatar" />
              <div style={{ flex: 1, display: 'grid', gap: 8 }}>
                <Shimmer className="shimmer-line shimmer-w-40" />
                <Shimmer className="shimmer-line shimmer-w-20" />
              </div>
              <Shimmer className="shimmer-pill" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Detail / edit pages while the target record is still hydrating. */
export function DetailShimmer({ cards = 3 }) {
  return (
    <div className="page" aria-busy="true" aria-label="Loading details">
      <StatCardsShimmer count={Math.min(cards, 4)} />
      <div className="card shimmer-card" style={{ padding: 18, marginTop: 16 }}>
        <Shimmer className="shimmer-line shimmer-w-40 shimmer-lg" style={{ marginBottom: 16 }} />
        {range(5).map((index) => (
          <div key={index} style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
            <Shimmer className="shimmer-line shimmer-w-30" />
            <Shimmer className="shimmer-line shimmer-w-50" />
          </div>
        ))}
      </div>
      <div className="card shimmer-card" style={{ padding: 18, marginTop: 16 }}>
        <Shimmer className="shimmer-line shimmer-w-50 shimmer-lg" style={{ marginBottom: 14 }} />
        <Shimmer className="shimmer-line shimmer-w-70" style={{ marginBottom: 10 }} />
        <Shimmer className="shimmer-line shimmer-w-60" style={{ marginBottom: 10 }} />
        <Shimmer className="shimmer-line shimmer-w-40" />
      </div>
    </div>
  )
}

export function FormShimmer() {
  return (
    <div className="page" aria-busy="true" aria-label="Loading form">
      <div className="card shimmer-card" style={{ padding: 18 }}>
        <Shimmer className="shimmer-line shimmer-w-40 shimmer-lg" style={{ marginBottom: 18 }} />
        <div style={{ display: 'grid', gap: 12 }}>
          <Shimmer className="shimmer-line shimmer-w-70" />
          <Shimmer className="shimmer-line shimmer-w-50" />
          <Shimmer className="shimmer-thumb" style={{ width: '100%', height: 120, borderRadius: 12 }} />
          <Shimmer className="shimmer-line shimmer-w-60" />
          <Shimmer className="shimmer-line shimmer-w-40" />
        </div>
      </div>
    </div>
  )
}

export function DashboardShimmer() {
  return (
    <div className="dashboard" aria-busy="true" aria-label="Loading dashboard">
      <StatCardsShimmer count={4} />
      <div className="dashboard-mid">
        <div className="card chart-card shimmer-card" style={{ padding: 18 }}>
          <div className="card-head" style={{ marginBottom: 16 }}>
            <Shimmer className="shimmer-line shimmer-w-30 shimmer-lg" />
            <div style={{ display: 'flex', gap: 8 }}>
              <Shimmer className="shimmer-pill" />
              <Shimmer className="shimmer-pill" />
              <Shimmer className="shimmer-pill" />
            </div>
          </div>
          <Shimmer className="shimmer-chart" />
        </div>
        <div className="card activity-card shimmer-card" style={{ padding: 18 }}>
          <Shimmer className="shimmer-line shimmer-w-50 shimmer-lg" style={{ marginBottom: 16 }} />
          {range(5).map((index) => (
            <div key={index} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14 }}>
              <Shimmer className="shimmer-avatar" />
              <div style={{ flex: 1, display: 'grid', gap: 6 }}>
                <Shimmer className="shimmer-line shimmer-w-70" />
                <Shimmer className="shimmer-line shimmer-w-40" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="card table-card shimmer-card" style={{ padding: 18 }}>
        <div className="card-head" style={{ marginBottom: 16 }}>
          <Shimmer className="shimmer-line shimmer-w-40 shimmer-lg" />
          <div style={{ display: 'flex', gap: 8 }}>
            <Shimmer className="shimmer-pill" />
            <Shimmer className="shimmer-pill" />
          </div>
        </div>
        {range(5).map((index) => (
          <div key={index} style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
            <Shimmer className="shimmer-line shimmer-w-40" />
            <Shimmer className="shimmer-line shimmer-w-20" />
            <Shimmer className="shimmer-line shimmer-w-20" />
            <Shimmer className="shimmer-line shimmer-w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}
