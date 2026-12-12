import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/ui/SearchInput'
import { Tx } from '@/components/ui/Tx'
import { Label } from '@/components/ui/Label'
import { Pencil, Plus, Search, Trash2, TicketPercent} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { FilterPills } from '@/components/ui/FilterPills'
import { Modal } from '@/components/ui/Modal'
import { SelectField, TextField, Option } from '@/components/ui/Fields'
import { useContent } from '@/features/content/context/ContentContext'
import { formatLongDate } from '@/lib/utils/csv'
import { usePersist } from '@/hooks/usePersist'
import { MoreMenu } from '@/components/ui/MoreMenu'
import { DeleteGameModal } from '@/features/content/components/DeleteGameModal'
import { DataBody, PageDataGate } from '@/components/ui/DataReady'
import { minSelectableDate } from '@/lib/utils/dates'

const emptyCoupon = {
  code: '',
  type: '% Discount',
  value: '',
  expiry: '',
  limit: '',
  usesPerUser: '1 time',
  audience: 'All users',
}

export function CouponsPage() {
  const { coupons, addCoupon, updateCoupon, deleteCoupon, isResourceLoading, isLoaded } = useContent()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyCoupon)
  const [saving, persist] = usePersist()
  const [confirm, setConfirm] = useState(null)

  const rows = useMemo(() => {
    return coupons.filter((item) => {
      const matches = item.code.toLowerCase().includes(query.toLowerCase())
      const status = filter === 'All' || item.status === filter
      return matches && status
    })
  }, [coupons, filter, query])

  function openAdd() {
    setEditing(null)
    setForm(emptyCoupon)
    setOpen(true)
  }

  function openEdit(item) {
    setEditing(item)
    setForm({
      code: item.code,
      type: item.type,
      value: String(item.value).replace('%', ''),
      expiry: item.expiry || '',
      limit: item.limit ? String(item.limit) : '',
      usesPerUser: item.usesPerUser,
      audience: item.audience,
    })
    setOpen(true)
  }

  async function save() {
    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: form.type.includes('%') ? `${form.value.replace('%', '')}%` : form.value,
      expiry: form.expiry,
      limit: form.limit ? Number(form.limit) : 'Unlimited',
      usesPerUser: form.usesPerUser,
      audience: form.audience,
      status: 'Active',
      used: editing?.used || 0,
    }
    await persist(
      () => (editing ? updateCoupon(editing.id, payload) : addCoupon(payload)),
      () => setOpen(false),
      { successMessage: editing ? 'Coupon updated' : 'Coupon created successfully' },
    )
  }

  return (
    <PageDataGate loading={isResourceLoading('coupons', coupons)} hasData={ coupons.length > 0 || isLoaded('coupons') } columns={7} rows={6}>
    <div className="page">
      <div className="toolbar">
        <label className="search-field">
          <Search size={18} />
          <SearchInput value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by code..." />
        </label>
        <FilterPills options={['All', 'Active', 'Expired', 'Disabled']} value={filter} onChange={setFilter} />
        <Button onClick={openAdd}>
          <Plus size={16} /> Create Coupon
        </Button>
      </div>

      <section className="table-card card">
          <DataBody
            loading={isResourceLoading('coupons', coupons)}
            items={rows}
            emptyIcon={TicketPercent}
            emptyTitle="No coupons yet"
            emptyDescription="Create promo codes for player discounts."
          >
        <table className="data-table">
          <thead>
            <tr>
              <th><Tx>#</Tx></th>
              <th><Tx>Code</Tx></th>
              <th><Tx>Type</Tx></th>
              <th><Tx>Value</Tx></th>
              <th><Tx>Used / Limit</Tx></th>
              <th><Tx>Expiry</Tx></th>
              <th><Tx>Target Audience</Tx></th>
              <th><Tx>Status</Tx></th>
              <th><Tx>Actions</Tx></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td><strong>{item.code}</strong></td>
                <td className="link-blue">{item.type}</td>
                <td><strong>{item.value}</strong></td>
                <td><strong>{item.used} / {item.limit}</strong></td>
                <td><strong>{formatLongDate(item.expiry)}</strong></td>
                <td><strong>{item.audience}</strong></td>
                <td className="status-green">{item.status}</td>
                <td>
                  <div className="icon-row">
                    <button className="icon-btn ghost" onClick={() => openEdit(item)} aria-label="Edit">
                      <Pencil size={16} />
                    </button>
                    <MoreMenu
                      items={[
                        { label: 'Edit', icon: <Pencil size={14} />, onClick: () => openEdit(item) },
                        { label: 'Delete', icon: <Trash2 size={14} />, danger: true, onClick: () => setConfirm(item) },
                      ]}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
                </DataBody>
</section>

      <Modal open={open} onClose={() => setOpen(false)} className="form-modal">
        <h2>{editing ? 'Edit Coupon' : 'Create Coupon'}</h2>
        <Label>Coupon Code</Label>
        <TextField placeholder="e.g. SUMMER24" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} />
        <Label>Type</Label>
        <SelectField value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}>
          <Option>% Discount</Option>
          <Option>Fixed amount</Option>
          <Option>Free rounds</Option>
        </SelectField>
        <Label>Value</Label>
        <TextField placeholder="e.g. 20 (for 20%)" value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} />
        <Label>Expiry Date</Label>
        <TextField
          type="date"
          min={minSelectableDate(form.expiry)}
          placeholder="Select date"
          value={form.expiry}
          onChange={(event) => setForm({ ...form, expiry: event.target.value })}
        />
        <Label>Usage Limit (total)</Label>
        <TextField placeholder="e.g. 500 · Leave blank for unlimited" value={form.limit} onChange={(event) => setForm({ ...form, limit: event.target.value })} />
        <Label>Uses per User</Label>
        <SelectField value={form.usesPerUser} onChange={(event) => setForm({ ...form, usesPerUser: event.target.value })}>
          <Option>1 time</Option>
          <Option>Unlimited</Option>
          <Option>3 times</Option>
        </SelectField>
        <Label>Target Audience</Label>
        <SelectField value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}>
          <Option>All users</Option>
          <Option>New users</Option>
          <Option>Returning users</Option>
        </SelectField>
        <Button className="btn-pill" onClick={save} loading={saving} disabled={!form.code.trim()} style={{ marginTop: 16 }}>
          {saving ? 'Saving...' : editing ? 'Save Coupon' : 'Create Coupon'}
        </Button>
        <button type="button" className="modal-x" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </Modal>
      <DeleteGameModal
        open={Boolean(confirm)}
        gameName={confirm?.code}
        title="Delete Coupon?"
        message={`This will permanently delete coupon '${confirm?.code || ''}'.`}
        confirmLabel="Delete Coupon"
        onCancel={() => setConfirm(null)}
        onConfirm={async () => {
          await deleteCoupon(confirm.id)
          setConfirm(null)
        }}
      />
    </div>
    </PageDataGate>
  )
}
