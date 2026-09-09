export function Modal({ open, onClose, children, className = '' }) {
  if (!open) return null

  return (
    <div className="modal-root">
      <button className="modal-backdrop" aria-label="Close dialog" onClick={onClose} />
      <div className={`modal-card ${className}`.trim()} role="dialog" aria-modal="true">
        {children}
      </div>
    </div>
  )
}
