import { useRef, useState, type ChangeEvent } from 'react'

import {
  createTrackerBackup,
  getTrackerBackupFilename,
  parseTrackerBackup,
  serializeTrackerBackup,
} from '../backup/trackerBackup'
import type { TrackerItem } from '../domain/tracker'
import ImportConfirmModal from './ImportConfirmModal'

interface BackupControlsProps {
  items: TrackerItem[]
  onImport: (items: TrackerItem[]) => void
}

function BackupControls({ items, onImport }: BackupControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [pendingItems, setPendingItems] = useState<TrackerItem[] | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const exportItems = () => {
    const backup = createTrackerBackup(items)
    const url = URL.createObjectURL(
      new Blob([serializeTrackerBackup(backup)], { type: 'application/json' }),
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = getTrackerBackupFilename(backup.exportedAt)
    anchor.click()
    URL.revokeObjectURL(url)
    setError(null)
    setMessage(`Exported ${items.length} ${items.length === 1 ? 'item' : 'items'}.`)
  }

  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setMessage(null)
    setError(null)

    try {
      const result = parseTrackerBackup(await file.text())
      if (!result.ok) {
        setError(result.error)
        return
      }
      setPendingItems(result.backup.items)
    } catch {
      setError('The selected backup could not be read.')
    }
  }

  const confirmImport = () => {
    if (pendingItems === null) return

    const importedCount = pendingItems.length
    onImport(pendingItems)
    setPendingItems(null)
    setMessage(
      `Imported ${importedCount} ${importedCount === 1 ? 'item' : 'items'}.`,
    )
  }

  return (
    <section className="backup-panel" aria-labelledby="backup-title">
      <div>
        <p className="section-kicker mb-1">YOUR DATA</p>
        <h2 className="h6 mb-1" id="backup-title">Backup or move your list</h2>
        <p className="backup-copy mb-0">Export JSON here, then import it on another device.</p>
      </div>
      <div className="backup-actions">
        <button className="btn btn-outline-primary btn-sm" onClick={exportItems}>
          Export backup
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={() => inputRef.current?.click()}
        >
          Import backup
        </button>
        <input
          ref={inputRef}
          className="visually-hidden"
          type="file"
          accept="application/json,.json"
          aria-label="Choose backup file"
          onChange={importFile}
        />
      </div>
      {message && <p className="backup-message mb-0" role="status">{message}</p>}
      {error && <p className="backup-error mb-0" role="alert">{error}</p>}

      {pendingItems !== null && (
        <ImportConfirmModal
          itemCount={pendingItems.length}
          onCancel={() => setPendingItems(null)}
          onConfirm={confirmImport}
        />
      )}
    </section>
  )
}

export default BackupControls
