import { useEffect } from 'react'

interface ImportConfirmModalProps {
  itemCount: number
  onCancel: () => void
  onConfirm: () => void
}

function ImportConfirmModal({
  itemCount,
  onCancel,
  onConfirm,
}: ImportConfirmModalProps) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onCancel])

  return (
    <>
      <div className="modal-backdrop show confirm-backdrop" />
      <div
        aria-labelledby="import-confirm-title"
        aria-modal="true"
        className="modal show d-block"
        role="dialog"
        tabIndex={-1}
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content confirm-content">
            <div className="modal-body p-4 text-center">
              <span className="import-mark" aria-hidden="true">⇩</span>
              <h2 className="h4 mt-3" id="import-confirm-title">
                Replace your current list?
              </h2>
              <p className="text-secondary mb-4">
                This backup contains {itemCount} {itemCount === 1 ? 'item' : 'items'}.
                Importing it replaces everything currently stored on this device.
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <button className="btn btn-light" onClick={onCancel}>Cancel</button>
                <button className="btn btn-primary" onClick={onConfirm}>
                  Replace and import
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ImportConfirmModal
