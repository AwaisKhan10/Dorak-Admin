import { EmptyState } from '@/components/ui/EmptyState'
import {
  CardGridShimmer,
  CategoriesShimmer,
  DashboardShimmer,
  Shimmer,
  StatCardsShimmer,
  TableShimmer,
} from '@/components/ui/Shimmer'

function range(count) {
  return Array.from({ length: count }, (_, index) => index)
}

/**
 * Full-page gate: shimmer while API hydrates, empty state when done with no rows.
 */
export function PageDataGate({
  loading,
  hasData = false,
  empty = null,
  variant = 'table',
  columns = 5,
  rows = 6,
  children,
}) {
  if (loading && !hasData) {
    if (variant === 'dashboard') return <DashboardShimmer />
    if (variant === 'categories') return <CategoriesShimmer />
    if (variant === 'cards') {
      return (
        <div className="page" aria-busy="true">
          <div className="toolbar shimmer-toolbar">
            <Shimmer className="shimmer-line shimmer-toolbar-search" />
            <Shimmer className="shimmer-btn" />
          </div>
          <CardGridShimmer count={rows} />
        </div>
      )
    }
    if (variant === 'stats') return <StatCardsShimmer count={columns} />
    return <TableShimmer columns={columns} rows={rows} />
  }

  if (!loading && !hasData && empty) return empty

  return children
}

/**
 * Card / table body: shimmer → empty (icon + text) → content.
 */
export function DataBody({
  loading = false,
  items = [],
  emptyIcon,
  emptyTitle = 'No data yet',
  emptyDescription = 'Nothing to show here right now.',
  emptyAction = null,
  shimmerRows = 5,
  children,
}) {
  const list = Array.isArray(items) ? items : []

  if (loading && list.length === 0) {
    return (
      <div className="data-body-shimmer" aria-busy="true" aria-label="Loading">
        {range(shimmerRows).map((index) => (
          <div key={index} className="data-body-shimmer-row">
            <Shimmer className="shimmer-line shimmer-w-40" />
            <Shimmer className="shimmer-line shimmer-w-20" />
            <Shimmer className="shimmer-line shimmer-w-30" />
          </div>
        ))}
      </div>
    )
  }

  if (list.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
        compact
      />
    )
  }

  return children
}
