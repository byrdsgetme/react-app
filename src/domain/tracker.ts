export type ItemType = 'task' | 'fun'

export type ItemStatus = 'todo' | 'in-progress' | 'completed'

export interface ChecklistStep {
  id: string
  title: string
  completed: boolean
}

export interface TrackerItem {
  id: string
  title: string
  description: string
  type: ItemType
  steps: ChecklistStep[]
  completedWithoutSteps: boolean
  createdAt: string
  updatedAt: string
}

export interface TrackerDraft {
  title: string
  description: string
  type: ItemType
  steps: ChecklistStep[]
}

interface TrackerFactories {
  createId: () => string
  now: () => string
}

const defaultFactories: TrackerFactories = {
  createId: () => crypto.randomUUID(),
  now: () => new Date().toISOString(),
}

export function getProgress(item: TrackerItem): number {
  if (item.steps.length === 0) {
    return item.completedWithoutSteps ? 100 : 0
  }

  const completedSteps = item.steps.filter((step) => step.completed).length
  return Math.round((completedSteps / item.steps.length) * 100)
}

export function getStatus(item: TrackerItem): ItemStatus {
  const progress = getProgress(item)

  if (progress === 0) {
    return 'todo'
  }

  if (progress === 100) {
    return 'completed'
  }

  return 'in-progress'
}

export function createTrackerItem(
  draft: TrackerDraft,
  factories: TrackerFactories = defaultFactories,
): TrackerItem {
  const timestamp = factories.now()

  return {
    id: factories.createId(),
    title: draft.title.trim(),
    description: draft.description.trim(),
    type: draft.type,
    steps: draft.steps
      .map((step) => ({
        ...step,
        id: step.id || factories.createId(),
        title: step.title.trim(),
      }))
      .filter((step) => step.title.length > 0),
    completedWithoutSteps: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function updateTrackerItem(
  item: TrackerItem,
  draft: TrackerDraft,
  updatedAt: string,
): TrackerItem {
  const steps = draft.steps
    .map((step) => ({ ...step, title: step.title.trim() }))
    .filter((step) => step.title.length > 0)

  return {
    ...item,
    title: draft.title.trim(),
    description: draft.description.trim(),
    type: draft.type,
    steps,
    completedWithoutSteps: steps.length === 0 ? false : item.completedWithoutSteps,
    updatedAt,
  }
}

export function isItemType(value: unknown): value is ItemType {
  return value === 'task' || value === 'fun'
}

export function isTrackerItem(value: unknown): value is TrackerItem {
  if (!value || typeof value !== 'object') {
    return false
  }

  const item = value as Record<string, unknown>
  if (
    typeof item.id !== 'string' ||
    typeof item.title !== 'string' ||
    typeof item.description !== 'string' ||
    !isItemType(item.type) ||
    typeof item.completedWithoutSteps !== 'boolean' ||
    typeof item.createdAt !== 'string' ||
    typeof item.updatedAt !== 'string' ||
    !Array.isArray(item.steps)
  ) {
    return false
  }

  return item.steps.every((step) => {
    if (!step || typeof step !== 'object') {
      return false
    }

    const candidate = step as Record<string, unknown>
    return (
      typeof candidate.id === 'string' &&
      typeof candidate.title === 'string' &&
      typeof candidate.completed === 'boolean'
    )
  })
}
