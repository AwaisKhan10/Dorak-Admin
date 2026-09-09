import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function PlaceholderPage({ title, copy, action }) {
  return (
    <div className="empty-card">
      <h2>{title}</h2>
      <p>{copy}</p>
      {action ? (
        <Button onClick={action.onClick}>
          <Plus size={16} /> {action.label}
        </Button>
      ) : null}
    </div>
  )
}
