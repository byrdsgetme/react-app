import { describe, expect, it } from 'vitest'

import { type TrackerItem } from '../domain/tracker'
import { trackerReducer } from './trackerReducer'

const first: TrackerItem = {
  id: 'first',
  title: 'First',
  description: '',
  type: 'task',
  steps: [
    { id: 'step-1', title: 'Step', completed: false },
    { id: 'step-2', title: 'Another step', completed: false },
  ],
  completedWithoutSteps: false,
  createdAt: 'created',
  updatedAt: 'created',
}

const second: TrackerItem = {
  ...first,
  id: 'second',
  title: 'Second',
  steps: [],
}

describe('trackerReducer', () => {
  it('replaces the complete state for a validated import', () => {
    const imported = [second]
    expect(trackerReducer([first], { type: 'replace', items: imported })).toBe(
      imported,
    )
  })

  it('prepends a created item', () => {
    expect(trackerReducer([first], { type: 'create', item: second })).toEqual([
      second,
      first,
    ])
  })

  it('updates only the requested item', () => {
    const state = [first, second]
    const result = trackerReducer(state, {
      type: 'update',
      id: 'first',
      draft: {
        title: ' Updated ',
        description: ' New description ',
        type: 'fun',
        steps: [],
      },
      updatedAt: 'updated',
    })

    expect(result[0]).toMatchObject({
      id: 'first',
      title: 'Updated',
      description: 'New description',
      type: 'fun',
      updatedAt: 'updated',
    })
    expect(result[1]).toBe(second)
    expect(state[0]).toBe(first)
  })

  it('returns the same state for an unknown update target', () => {
    const state = [first]
    expect(
      trackerReducer(state, {
        type: 'update',
        id: 'missing',
        draft: { title: '', description: '', type: 'task', steps: [] },
        updatedAt: 'later',
      }),
    ).toBe(state)
  })

  it('deletes only a known item', () => {
    const state = [first, second]
    expect(trackerReducer(state, { type: 'delete', id: 'first' })).toEqual([
      second,
    ])
    expect(trackerReducer(state, { type: 'delete', id: 'missing' })).toBe(state)
  })

  it('toggles only a known checklist step', () => {
    const state = [first, second]
    const result = trackerReducer(state, {
      type: 'toggle-step',
      itemId: 'first',
      stepId: 'step-1',
      updatedAt: 'later',
    })

    expect(result[0].steps[0].completed).toBe(true)
    expect(result[0].updatedAt).toBe('later')
    expect(result[1]).toBe(second)
    expect(first.steps[0].completed).toBe(false)
  })

  it('ignores unknown items and steps when toggling a step', () => {
    const state = [first]
    expect(
      trackerReducer(state, {
        type: 'toggle-step',
        itemId: 'missing',
        stepId: 'step-1',
        updatedAt: 'later',
      }),
    ).toBe(state)
    expect(
      trackerReducer(state, {
        type: 'toggle-step',
        itemId: 'first',
        stepId: 'missing',
        updatedAt: 'later',
      }),
    ).toBe(state)
  })

  it('toggles checklist-free completion without touching other items', () => {
    const state = [first, second]
    const result = trackerReducer(state, {
      type: 'toggle-standalone',
      id: 'second',
      updatedAt: 'later',
    })

    expect(result[0]).toBe(first)
    expect(result[1]).toMatchObject({
      completedWithoutSteps: true,
      updatedAt: 'later',
    })
    expect(second.completedWithoutSteps).toBe(false)
  })

  it('ignores invalid standalone completion targets', () => {
    const state = [first, second]
    expect(
      trackerReducer(state, {
        type: 'toggle-standalone',
        id: 'missing',
        updatedAt: 'later',
      }),
    ).toBe(state)
    expect(
      trackerReducer(state, {
        type: 'toggle-standalone',
        id: 'first',
        updatedAt: 'later',
      }),
    ).toBe(state)
  })
})
