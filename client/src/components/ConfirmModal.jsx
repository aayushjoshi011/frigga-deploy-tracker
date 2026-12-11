import { useEffect } from 'react'

// A small confirmation dialog. Nothing happens until the user clicks the confirm button.
export default function ConfirmModal({ title, message, confirmLabel, onConfirm, onCancel }) {
  // Close the dialog when Escape is pressed.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onCancel() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="modal-backdrop">
      <div className="modal card" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <h2 id="modal-title">{title}</h2>
        <p className="muted">{message}</p>
        <div className="modal-actions">
          {/* Cancel is focused first, so pressing Enter by accident does not confirm */}
          <button className="btn secondary" onClick={onCancel} autoFocus>Cancel</button>
          <button className="btn danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
