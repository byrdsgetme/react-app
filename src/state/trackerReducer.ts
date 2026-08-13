import {
  type TrackerDraft,
  type TrackerItem,
  updateTrackerItem,
} from '../domain/tracker'

export type TrackerAction =
  | { type: 'create'; item: TrackerItem }
  | { type: 'replace'; items: TrackerItem[] }
  | { type: 'update'; id: string; draft: TrackerDraft; updatedAt: string }
  | { type: 'delete'; id: string }
  | { type: 'toggle-step'; itemId: string; stepId: string; updatedAt: string }
  | { type: 'toggle-standalone'; id: string; updatedAt: string }

export function trackerReducer(
  state: TrackerItem[],
  action: TrackerAction,
): TrackerItem[] {
  switch (action.type) {
    case 'replace':
      return action.items

    case 'create':
      return [action.item, ...state]

    case 'update': {
      const item = state.find((candidate) => candidate.id === action.id)
      if (!item) {
        return state
      }

      return state.map((candidate) =>
        candidate.id === action.id
          ? updateTrackerItem(candidate, action.draft, action.updatedAt)
          : candidate,
      )
    }

    case 'delete': {
      if (!state.some((item) => item.id === action.id)) {
        return state
      }

      return state.filter((item) => item.id !== action.id)
    }

    case 'toggle-step': {
      const item = state.find((candidate) => candidate.id === action.itemId)
      if (!item?.steps.some((step) => step.id === action.stepId)) {
        return state
      }

      return state.map((candidate) =>
        candidate.id === action.itemId
          ? {
              ...candidate,
              steps: candidate.steps.map((step) =>
                step.id === action.stepId
                  ? { ...step, completed: !step.completed }
                  : step,
              ),
              updatedAt: action.updatedAt,
            }
          : candidate,
      )
    }

    case 'toggle-standalone': {
      const item = state.find((candidate) => candidate.id === action.id)
      if (!item || item.steps.length > 0) {
        return state
      }

      return state.map((candidate) =>
        candidate.id === action.id
          ? {
              ...candidate,
              completedWithoutSteps: !candidate.completedWithoutSteps,
              updatedAt: action.updatedAt,
            }
          : candidate,
      )
    }
  }
}
