import { isTrackerItem, type TrackerItem } from '../domain/tracker'

export const TRACKER_STORAGE_KEY = 'do-and-enjoy.items.v1'

type ReadableStorage = Pick<Storage, 'getItem'>
type WritableStorage = Pick<Storage, 'setItem'>

export function loadTrackerItems(
  storage: ReadableStorage = localStorage,
): TrackerItem[] {
  try {
    const value = storage.getItem(TRACKER_STORAGE_KEY)
    if (value === null) {
      return []
    }

    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) && parsed.every(isTrackerItem) ? parsed : []
  } catch {
    return []
  }
}

export function saveTrackerItems(
  items: TrackerItem[],
  storage: WritableStorage = localStorage,
): boolean {
  try {
    storage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}
