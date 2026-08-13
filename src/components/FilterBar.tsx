import { type StatusFilter, type TypeFilter } from '../App'

interface FilterBarProps {
  typeFilter: TypeFilter
  statusFilter: StatusFilter
  resultCount: number
  onTypeChange: (value: TypeFilter) => void
  onStatusChange: (value: StatusFilter) => void
  onClear: () => void
}

function FilterBar({
  typeFilter,
  statusFilter,
  resultCount,
  onTypeChange,
  onStatusChange,
  onClear,
}: FilterBarProps) {
  const filtersAreActive = typeFilter !== 'all' || statusFilter !== 'all'

  return (
    <div className="filter-panel">
      <div className="filter-heading">
        <div>
          <p className="section-kicker mb-1">YOUR LIST</p>
          <h2 className="h4 mb-0">What’s happening?</h2>
        </div>
        <span className="result-count">
          {resultCount} {resultCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="filter-controls">
        <div>
          <label className="form-label" htmlFor="type-filter">
            Type
          </label>
          <select
            className="form-select"
            id="type-filter"
            value={typeFilter}
            onChange={(event) => onTypeChange(event.target.value as TypeFilter)}
          >
            <option value="all">All types</option>
            <option value="task">Tasks</option>
            <option value="fun">Fun</option>
          </select>
        </div>

        <div>
          <label className="form-label" htmlFor="status-filter">
            Status
          </label>
          <select
            className="form-select"
            id="status-filter"
            value={statusFilter}
            onChange={(event) =>
              onStatusChange(event.target.value as StatusFilter)
            }
          >
            <option value="all">All statuses</option>
            <option value="todo">Todo</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <button
          className="btn btn-link clear-button"
          disabled={!filtersAreActive}
          onClick={onClear}
        >
          Clear filters
        </button>
      </div>
    </div>
  )
}

export default FilterBar
