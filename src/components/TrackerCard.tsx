import {
  getProgress,
  getStatus,
  type TrackerItem,
} from '../domain/tracker'

interface TrackerCardProps {
  item: TrackerItem
  onEdit: (item: TrackerItem) => void
  onDelete: (item: TrackerItem) => void
  onToggleStep: (itemId: string, stepId: string) => void
  onToggleStandalone: (id: string) => void
}

const statusLabels = {
  todo: 'Todo',
  'in-progress': 'In progress',
  completed: 'Completed',
}

function TrackerCard({
  item,
  onEdit,
  onDelete,
  onToggleStep,
  onToggleStandalone,
}: TrackerCardProps) {
  const progress = getProgress(item)
  const status = getStatus(item)
  const isFun = item.type === 'fun'

  return (
    <article className={`tracker-card ${isFun ? 'fun-card' : 'task-card'}`}>
      <div className="card-topline">
        <span className={`type-badge ${isFun ? 'fun-badge' : 'task-badge'}`}>
          <span aria-hidden="true">{isFun ? '✦' : '✓'}</span>{' '}
          {isFun ? 'Fun' : 'Task'}
        </span>
        <span className={`status-badge status-${status}`}>
          {statusLabels[status]}
        </span>
      </div>

      <div className="card-title-row">
        <div>
          <h3 className="h5 mb-1">{item.title}</h3>
          {item.description && <p className="item-description">{item.description}</p>}
        </div>
        <div className="card-actions">
          <button
            aria-label={`Edit ${item.title}`}
            className="icon-button"
            onClick={() => onEdit(item)}
            title="Edit"
          >
            ✎
          </button>
          <button
            aria-label={`Delete ${item.title}`}
            className="icon-button danger-icon"
            onClick={() => onDelete(item)}
            title="Delete"
          >
            ×
          </button>
        </div>
      </div>

      {item.steps.length > 0 ? (
        <div className="step-list" aria-label={`${item.title} checklist`}>
          {item.steps.map((step) => {
            const inputId = `step-${item.id}-${step.id}`
            return (
              <div className="form-check step-row" key={step.id}>
                <input
                  checked={step.completed}
                  className="form-check-input"
                  id={inputId}
                  onChange={() => onToggleStep(item.id, step.id)}
                  type="checkbox"
                />
                <label
                  className={`form-check-label ${step.completed ? 'completed-step' : ''}`}
                  htmlFor={inputId}
                >
                  {step.title}
                </label>
              </div>
            )
          })}
        </div>
      ) : (
        <button
          className={`btn standalone-button ${status === 'completed' ? 'btn-outline-secondary' : 'btn-outline-primary'}`}
          onClick={() => onToggleStandalone(item.id)}
        >
          {status === 'completed' ? 'Reopen item' : 'Mark complete'}
        </button>
      )}

      <div className="progress-section">
        <div className="progress-label">
          <span>Progress</span>
          <strong>{progress}%</strong>
        </div>
        <div
          aria-label={`${item.title} progress`}
          aria-valuemax={100}
          aria-valuemin={0}
          aria-valuenow={progress}
          className="progress"
          role="progressbar"
        >
          <div
            className={`progress-bar ${isFun ? 'fun-progress' : 'task-progress'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </article>
  )
}

export default TrackerCard
