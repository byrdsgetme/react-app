import { describe, expect, it, vi } from 'vitest'

import { type TrackerItem } from '../domain/tracker'
import {
  loadTrackerItems,
  saveTrackerItems,
  TRACKER_STORAGE_KEY,
} from './trackerStorage'

const item: TrackerItem = {
  id: 'item',
  title: 'Learn React',
  description: '',
  type: 'task',
  steps: [],
  completedWithoutSteps: false,
  createdAt: 'created',
  updatedAt: 'updated',
}

describe('trackerStorage', () => {
  it('returns an empty list when no data exists', () => {
    expect(loadTrackerItems({ getItem: () => null })).toEqual([])
  })

  it('loads valid saved items', () => {
    expect(
      loadTrackerItems({ getItem: () => JSON.stringify([item]) }),
    ).toEqual([item])
  })

  it.each(['not json', '{}', JSON.stringify([{ ...item, id: 1 }])])(
    'returns an empty list for invalid saved data',
    (value) => {
      expect(loadTrackerItems({ getItem: () => value })).toEqual([])
    },
  )

  it('recovers when reading storage throws', () => {
    expect(
      loadTrackerItems({
        getItem: () => {
          throw new Error('denied')
        },
      }),
    ).toEqual([])
  })

  it('saves items under the versioned key', () => {
    const setItem = vi.fn()

    expect(saveTrackerItems([item], { setItem })).toBe(true)
    expect(setItem).toHaveBeenCalledWith(
      TRACKER_STORAGE_KEY,
      JSON.stringify([item]),
    )
  })

  it('reports a failed storage write without throwing', () => {
    expect(
      saveTrackerItems([item], {
        setItem: () => {
          throw new Error('full')
        },
      }),
    ).toBe(false)
  })

  it('uses browser storage by default', () => {
    localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify([item]))
    expect(loadTrackerItems()).toEqual([item])
    expect(saveTrackerItems([])).toBe(true)
    expect(localStorage.getItem(TRACKER_STORAGE_KEY)).toBe('[]')
  })
})
