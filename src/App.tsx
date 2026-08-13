import { useEffect, useMemo, useReducer, useState } from 'react'

import './App.css'
import BackupControls from './components/BackupControls'
import ConfirmModal from './components/ConfirmModal'
import DashboardHeader from './components/DashboardHeader'
import EmptyState from './components/EmptyState'
import FilterBar from './components/FilterBar'
import TrackerCard from './components/TrackerCard'
import TrackerModal from './components/TrackerModal'
import PwaUpdatePrompt from './pwa/PwaUpdatePrompt'
import {
  createTrackerItem,
  getStatus,
  type ItemStatus,
  type ItemType,
  type TrackerDraft,
  type TrackerItem,
} from './domain/tracker'
import { trackerReducer } from './state/trackerReducer'
import { loadTrackerItems, saveTrackerItems } from './storage/trackerStorage'

export type TypeFilter = 'all' | ItemType
export type StatusFilter = 'all' | ItemStatus

function App() {
  const [items, dispatch] = useReducer(trackerReducer, [], () => loadTrackerItems())
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<TrackerItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<TrackerItem | null>(null)

  useEffect(() => {
    saveTrackerItems(items)
  }, [items])

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          (typeFilter === 'all' || item.type === typeFilter) &&
          (statusFilter === 'all' || getStatus(item) === statusFilter),
      ),
    [items, statusFilter, typeFilter],
  )

  const openCreateModal = () => {
    setEditingItem(null)
    setIsEditorOpen(true)
  }

  const openEditModal = (item: TrackerItem) => {
    setEditingItem(item)
    setIsEditorOpen(true)
  }

  const closeEditor = () => {
    setIsEditorOpen(false)
    setEditingItem(null)
  }

  const submitItem = (draft: TrackerDraft) => {
    if (editingItem) {
      dispatch({
        type: 'update',
        id: editingItem.id,
        draft,
        updatedAt: new Date().toISOString(),
      })
    } else {
      dispatch({ type: 'create', item: createTrackerItem(draft) })
    }

    closeEditor()
  }

  const toggleStep = (itemId: string, stepId: string) => {
    dispatch({
      type: 'toggle-step',
      itemId,
      stepId,
      updatedAt: new Date().toISOString(),
    })
  }

  const toggleStandalone = (id: string) => {
    dispatch({
      type: 'toggle-standalone',
      id,
      updatedAt: new Date().toISOString(),
    })
  }

  const confirmDelete = () => {
    if (deletingItem) {
      dispatch({ type: 'delete', id: deletingItem.id })
      setDeletingItem(null)
    }
  }

  return (
    <main className="app-shell">
      <DashboardHeader items={items} onCreate={openCreateModal} />

      <section className="container dashboard-content" aria-label="Tracker dashboard">
        <FilterBar
          resultCount={filteredItems.length}
          statusFilter={statusFilter}
          typeFilter={typeFilter}
          onStatusChange={setStatusFilter}
          onTypeChange={setTypeFilter}
          onClear={() => {
            setTypeFilter('all')
            setStatusFilter('all')
          }}
        />

        <BackupControls
          items={items}
          onImport={(importedItems) =>
            dispatch({ type: 'replace', items: importedItems })
          }
        />

        {filteredItems.length > 0 ? (
          <div className="row g-4" aria-live="polite">
            {filteredItems.map((item) => (
              <div className="col-12 col-lg-6" key={item.id}>
                <TrackerCard
                  item={item}
                  onDelete={setDeletingItem}
                  onEdit={openEditModal}
                  onToggleStandalone={toggleStandalone}
                  onToggleStep={toggleStep}
                />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState hasItems={items.length > 0} onCreate={openCreateModal} />
        )}
      </section>

      {isEditorOpen && (
        <TrackerModal
          item={editingItem}
          key={editingItem?.id ?? 'new-item'}
          onClose={closeEditor}
          onSubmit={submitItem}
        />
      )}

      {deletingItem && (
        <ConfirmModal
          itemTitle={deletingItem.title}
          onCancel={() => setDeletingItem(null)}
          onConfirm={confirmDelete}
        />
      )}

      <PwaUpdatePrompt />
    </main>
  )
}

export default App
