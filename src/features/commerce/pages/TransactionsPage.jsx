import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { Calendar, Search, Receipt} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FilterPills } from '@/components/ui/FilterPills'
import { StatCard } from '@/features/dashboard/components/StatCard'
import { useContent } from '@/features/content/context/ContentContext'
import { downloadCsv } from '@/lib/utils/csv'
import { transactionsApi } from '@/services/admin'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'

const typeMap = {
  'All Types': null,
  Purchases: 'Purchase',
  Gifts: 'Gift',
  'Coupon Redemptions': 'Coupon',
}

export function TransactionsPage() {
  const { transactions, isResourceLoading, isLoaded } = useContent()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('All Types')

  const rows = useMemo(() => {
    return transactions.filter((item) => {
      const matches = `${item.user} ${item.recipient}`.toLowerCase().includes(query.toLowerCase())
      const wanted = typeMap[type]
      return matches && (!wanted || item.type === wanted)
    })
  }, [query, transactions, type])

  async function exportRows() {
    try {
      const blob = await transactionsApi.exportCsv()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'transactions.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      downloadCsv('transactions.csv', [
        ['Date', 'User', 'Type', 'Package', 'Rounds', 'Amount', 'Coupon', 'Recipient'],
        ...rows.map((item) => [item.date, item.user, item.type, item.package, item.rounds, item.amount, item.coupon, item.recipient]),
      ])
    }
  }

  return (
    <PageDataGate loading={isResourceLoading('transactions', transactions)} hasData={ transactions.length > 0 || isLoaded('transactions') } columns={8} rows={7}>
    <div className="page">
      <div className="toolbar">
        <Button onClick={exportRows}>
          Export CSV
        </Button>
        <label className="search-field">
          <Search size={18} />
          <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by user or phone..." />
        </label>
        <FilterPills options={['All Types', 'Purchases', 'Gifts', 'Coupon Redemptions']} value={type} onChange={setType} />
        <button type="button" className="pill">
          <Calendar size={16} /> Date range
        </button>
      </div>

      <div className="stat-row">
        <StatCard label="Total Revenue" value="$5,420" hideTrend />
        <StatCard label="Purchases" value="1,204" hideTrend />
        <StatCard label="Gifts Sent" value="47" hideTrend />
        <StatCard label="Coupon Saves" value="$342" hideTrend />
      </div>

      <section className="table-card card">
          <DataBody
            loading={isResourceLoading('transactions', transactions)}
            items={rows}
            emptyIcon={Receipt}
            emptyTitle="No transactions yet"
            emptyDescription="Purchases, gifts, and coupon redemptions will appear here."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th><Tx>#</Tx></th>
              <th><Tx>Date & Time</Tx></th>
              <th><Tx>User</Tx></th>
              <th><Tx>Type</Tx></th>
              <th><Tx>Package</Tx></th>
              <th><Tx>Rounds</Tx></th>
              <th><Tx>Amount</Tx></th>
              <th><Tx>Coupon</Tx></th>
              <th><Tx>Recipient (gifts)</Tx></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.date}</td>
                <td><strong>{item.user}</strong></td>
                <td>{item.type}</td>
                <td>{item.package}</td>
                <td><strong>{item.rounds}</strong></td>
                <td><strong>{item.amount}</strong></td>
                <td className="status-green">{item.coupon}</td>
                <td>{item.recipient}</td>
              </tr>
            ))}
          </tbody>
        </table>
                </DataBody>
</section>
    </div>
    </PageDataGate>
  )
}
