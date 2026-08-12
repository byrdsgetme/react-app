import { useEffect } from 'react'

interface ConfirmModalProps {
  itemTitle: string
  onCancel: () => void
  onConfirm: () => void
}

function ConfirmModal({ itemTitle, onCancel, onConfirm }: ConfirmModalProps) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onCancel])

  return (
    <>
      <div className="modal-backdrop show confirm-backdrop" />
      <div
        aria-labelledby="confirm-title"
        aria-modal="true"
        className="modal show d-block"
        role="dialog"
        tabIndex={-1}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content confirm-content">
            <div className="modal-body p-4 text-center">
              <span className="delete-mark" aria-hidden="true">
                ×
              </span>
              <h2 className="h4 mt-3" id="confirm-title">
                Delete “{itemTitle}”?
              </h2>
              <p className="text-secondary mb-4">
                This removes the item and its checklist from this browser.
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <button className="btn btn-light" onClick={onCancel}>
                  Keep it
                </button>
                <button className="btn btn-danger" onClick={onConfirm}>
                  Delete item
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ConfirmModal
