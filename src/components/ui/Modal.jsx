import { useLocale } from '@/i18n/locale'

export function Modal({ open, onClose, children, className = '' }) {
  const { t } = useLocale()
  if (!open) return null

  return (
    <div className="modal-root">
      <button className="modal-backdrop" aria-label={t('Close dialog')} onClick={onClose} />
      <div className={`modal-card ${className}`.trim()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  )
}
