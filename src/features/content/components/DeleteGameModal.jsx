import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'

export function DeleteGameModal({
  open,
  gameName,
  title = 'Delete Game?',
  message,
  confirmLabel = 'Delete Game',
  loading = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal open={open} onClose={() => { if (!loading) onCancel?.() }} className="delete-modal">
      <h2>{title}</h2>
      <p>
        {message ||
          `This will permanently delete '${gameName}' and all its challenges. This action cannot be undone.`}
      </p>
      <Button variant="danger" onClick={onConfirm} loading={loading}>
        {loading ? 'Deleting...' : confirmLabel}
      </Button>
      <Button onClick={onCancel} disabled={loading}>Cancel</Button>
      <button type="button" className="modal-x" onClick={onCancel} disabled={loading} aria-label="Close">
        ×
      </button>
    </Modal>
  )
}
