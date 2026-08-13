import { useEffect, useState, type FormEvent } from 'react'

import {
  type ChecklistStep,
  type ItemType,
  type TrackerDraft,
  type TrackerItem,
} from '../domain/tracker'

interface TrackerModalProps {
  item: TrackerItem | null
  onClose: () => void
  onSubmit: (draft: TrackerDraft) => void
}

function TrackerModal({ item, onClose, onSubmit }: TrackerModalProps) {
  const [title, setTitle] = useState(item?.title ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [type, setType] = useState<ItemType>(item?.type ?? 'task')
  const [steps, setSteps] = useState<ChecklistStep[]>(item?.steps ?? [])
  const [error, setError] = useState('')

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  const addStep = () => {
    setSteps((current) => [
      ...current,
      { id: crypto.randomUUID(), title: '', completed: false },
    ])
  }

  const updateStep = (id: string, value: string) => {
    setSteps((current) =>
      current.map((step) => (step.id === id ? { ...step, title: value } : step)),
    )
  }

  const removeStep = (id: string) => {
    setSteps((current) => current.filter((step) => step.id !== id))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!title.trim()) {
      setError('Give this item a short title before saving.')
      return
    }

    onSubmit({ title, description, type, steps })
  }

  return (
    <>
      <div className="modal-backdrop show" />
      <div
        aria-labelledby="tracker-modal-title"
        aria-modal="true"
        className="modal show d-block"
        role="dialog"
        tabIndex={-1}
      >
        <div className="modal-dialog modal-dialog-centered modal-lg">
          <div className="modal-content tracker-modal-content">
            <form onSubmit={handleSubmit}>
              <div className="modal-header border-0">
                <div>
                  <p className="section-kicker mb-1">
                    {item ? 'MAKE A CHANGE' : 'CAPTURE AN IDEA'}
                  </p>
                  <h2 className="modal-title h4" id="tracker-modal-title">
                    {item ? 'Edit item' : 'Add something new'}
                  </h2>
                </div>
                <button
                  aria-label="Close"
                  className="btn-close"
                  onClick={onClose}
                  type="button"
                />
              </div>

              <div className="modal-body pt-2">
                {error && (
                  <div className="alert alert-danger py-2" role="alert">
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label" htmlFor="item-title">
                    Title <span aria-hidden="true">*</span>
                  </label>
                  <input
                    autoFocus
                    className="form-control form-control-lg"
                    id="item-title"
                    onChange={(event) => {
                      setTitle(event.target.value)
                      if (error) setError('')
                    }}
                    placeholder="What would you like to do?"
                    value={title}
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-md-8">
                    <label className="form-label" htmlFor="item-description">
                      Description <span className="optional-label">Optional</span>
                    </label>
                    <textarea
                      className="form-control"
                      id="item-description"
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="Add a little context"
                      rows={3}
                      value={description}
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="item-type">
                      Type
                    </label>
                    <select
                      className="form-select"
                      id="item-type"
                      onChange={(event) => setType(event.target.value as ItemType)}
                      value={type}
                    >
                      <option value="task">Task</option>
                      <option value="fun">Fun</option>
                    </select>
                  </div>
                </div>

                <div className="checklist-editor">
                  <div className="checklist-heading">
                    <div>
                      <h3 className="h6 mb-1">Checklist steps</h3>
                      <p className="small text-secondary mb-0">
                        Progress is calculated from the steps you complete.
                      </p>
                    </div>
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={addStep}
                      type="button"
                    >
                      + Add step
                    </button>
                  </div>

                  {steps.length === 0 ? (
                    <p className="empty-checklist mb-0">
                      No steps yet. This item will use a simple complete button.
                    </p>
                  ) : (
                    <div className="d-grid gap-2">
                      {steps.map((step, index) => (
                        <div className="step-editor-row" key={step.id}>
                          <span className="step-number" aria-hidden="true">
                            {index + 1}
                          </span>
                          <label className="visually-hidden" htmlFor={`draft-${step.id}`}>
                            Step {index + 1}
                          </label>
                          <input
                            aria-label={`Step ${index + 1}`}
                            className="form-control"
                            id={`draft-${step.id}`}
                            onChange={(event) => updateStep(step.id, event.target.value)}
                            placeholder="Describe this step"
                            value={step.title}
                          />
                          <button
                            aria-label={`Remove step ${index + 1}`}
                            className="icon-button danger-icon"
                            onClick={() => removeStep(step.id)}
                            type="button"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="modal-footer border-0">
                <button className="btn btn-light" onClick={onClose} type="button">
                  Cancel
                </button>
                <button className="btn btn-primary px-4" type="submit">
                  {item ? 'Save changes' : 'Create item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  )
}

export default TrackerModal
