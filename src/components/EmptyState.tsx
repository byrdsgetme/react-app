interface EmptyStateProps {
  hasItems: boolean
  onCreate: () => void
}

function EmptyState({ hasItems, onCreate }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-icon" aria-hidden="true">
        {hasItems ? '⌕' : '✦'}
      </span>
      <h2 className="h4">
        {hasItems ? 'Nothing matches those filters' : 'Your list is wide open'}
      </h2>
      <p className="text-secondary">
        {hasItems
          ? 'Try clearing a filter to bring your items back.'
          : 'Add a task to tackle or something fun to look forward to.'}
      </p>
      {!hasItems && (
        <button className="btn btn-primary" onClick={onCreate}>
          Add your first item
        </button>
      )}
    </div>
  )
}

export default EmptyState
