import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useLocale } from '@/i18n/locale'

function extractQuotedName(text) {
  const match = String(text || '').match(/'([^']*)'/)
  return match ? match[1] : ''
}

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
  const { t } = useLocale()
  const raw = message != null ? String(message) : ''
  const name = extractQuotedName(raw) || gameName || ''

  let body
  if (!raw) {
    body = t(
      "This will permanently delete '{{name}}' and all its challenges. This action cannot be undone.",
      { name },
    )
  } else if (/and all its challenges/i.test(raw)) {
    body = t(
      "This will permanently delete '{{name}}' and all its challenges. This action cannot be undone.",
      { name },
    )
  } else if (/How to Play guide/i.test(raw)) {
    body = t("This will permanently delete the How to Play guide for '{{name}}'.", { name })
  } else if (/delete coupon/i.test(raw)) {
    body = t("This will permanently delete coupon '{{name}}'.", { name })
  } else if (/This action cannot be undone/i.test(raw)) {
    body = t("This will permanently delete '{{name}}'. This action cannot be undone.", { name })
  } else if (/this punishment/i.test(raw)) {
    body = t('This will permanently delete this punishment.')
  } else if (/This will permanently delete/i.test(raw)) {
    body = t("This will permanently delete '{{name}}'.", { name })
  } else {
    body = t(raw)
  }

  return (
    <Modal open={open} onClose={() => { if (!loading) onCancel?.() }} className="delete-modal">
      <h2>{t(title)}</h2>
      <p>{body}</p>
      <Button variant="danger" onClick={onConfirm} loading={loading}>
        {loading ? 'Deleting...' : confirmLabel}
      </Button>
      <Button onClick={onCancel} disabled={loading}>Cancel</Button>
      <button type="button" className="modal-x" onClick={onCancel} disabled={loading} aria-label={t('Close')}>
        ×
      </button>
    </Modal>
  )
}
