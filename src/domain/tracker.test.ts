import { describe, expect, it } from 'vitest'

import {
  createTrackerItem,
  getProgress,
  getStatus,
  isItemType,
  isTrackerItem,
  type TrackerDraft,
  type TrackerItem,
  updateTrackerItem,
} from './tracker'

const draft: TrackerDraft = {
  title: '  Plan a picnic  ',
  description: '  Pick a sunny afternoon.  ',
  type: 'fun',
  steps: [
    { id: 'step-1', title: '  Pack snacks  ', completed: true },
    { id: '', title: 'Bring a blanket', completed: false },
    { id: 'blank', title: '   ', completed: false },
  ],
}

const baseItem: TrackerItem = {
  id: 'item-1',
  title: 'Plan a picnic',
  description: 'Pick a sunny afternoon.',
  type: 'fun',
  steps: [],
  completedWithoutSteps: false,
  createdAt: '2026-08-12T00:00:00.000Z',
  updatedAt: '2026-08-12T00:00:00.000Z',
}

describe('tracker domain', () => {
  it('derives status and progress for checklist-free items', () => {
    expect(getProgress(baseItem)).toBe(0)
    expect(getStatus(baseItem)).toBe('todo')

    const completed = { ...baseItem, completedWithoutSteps: true }
    expect(getProgress(completed)).toBe(100)
    expect(getStatus(completed)).toBe('completed')
  })

  it('derives status and rounded progress from checklist steps', () => {
    const todo = {
      ...baseItem,
      steps: [
        { id: '1', title: 'One', completed: false },
        { id: '2', title: 'Two', completed: false },
      ],
    }
    const inProgress = {
      ...todo,
      steps: [
        { id: '1', title: 'One', completed: true },
        { id: '2', title: 'Two', completed: false },
        { id: '3', title: 'Three', completed: false },
      ],
    }
    const completed = {
      ...todo,
      steps: todo.steps.map((step) => ({ ...step, completed: true })),
    }

    expect(getProgress(todo)).toBe(0)
    expect(getStatus(todo)).toBe('todo')
    expect(getProgress(inProgress)).toBe(33)
    expect(getStatus(inProgress)).toBe('in-progress')
    expect(getProgress(completed)).toBe(100)
    expect(getStatus(completed)).toBe('completed')
  })

  it('creates a normalized item with generated identifiers and timestamps', () => {
    const identifiers = ['item-created', 'step-created']
    const item = createTrackerItem(draft, {
      createId: () => identifiers.shift() ?? 'unexpected',
      now: () => '2026-08-12T09:00:00.000Z',
    })

    expect(item).toEqual({
      id: 'item-created',
      title: 'Plan a picnic',
      description: 'Pick a sunny afternoon.',
      type: 'fun',
      steps: [
        { id: 'step-1', title: 'Pack snacks', completed: true },
        { id: 'step-created', title: 'Bring a blanket', completed: false },
      ],
      completedWithoutSteps: false,
      createdAt: '2026-08-12T09:00:00.000Z',
      updatedAt: '2026-08-12T09:00:00.000Z',
    })
  })

  it('uses browser factories by default', () => {
    const item = createTrackerItem({
      title: 'Read',
      description: '',
      type: 'task',
      steps: [],
    })

    expect(item.id).toBeTruthy()
    expect(Number.isNaN(Date.parse(item.createdAt))).toBe(false)
  })

  it('updates editable fields without replacing identity or creation time', () => {
    const updated = updateTrackerItem(
      { ...baseItem, completedWithoutSteps: true },
      draft,
      '2026-08-12T10:00:00.000Z',
    )

    expect(updated.id).toBe(baseItem.id)
    expect(updated.createdAt).toBe(baseItem.createdAt)
    expect(updated.title).toBe('Plan a picnic')
    expect(updated.description).toBe('Pick a sunny afternoon.')
    expect(updated.steps).toHaveLength(2)
    expect(updated.completedWithoutSteps).toBe(true)
    expect(updated.updatedAt).toBe('2026-08-12T10:00:00.000Z')
  })

  it('resets standalone completion when the final checklist step is removed', () => {
    const updated = updateTrackerItem(
      { ...baseItem, completedWithoutSteps: true },
      { title: 'Keep going', description: '', type: 'task', steps: [] },
      'later',
    )

    expect(updated.completedWithoutSteps).toBe(false)
  })
})

describe('tracker validation', () => {
  it('recognizes supported item types', () => {
    expect(isItemType('task')).toBe(true)
    expect(isItemType('fun')).toBe(true)
    expect(isItemType('work')).toBe(false)
  })

  it('accepts a valid tracker item', () => {
    expect(
      isTrackerItem({
        ...baseItem,
        steps: [{ id: 'step', title: 'Do it', completed: false }],
      }),
    ).toBe(true)
  })

  it.each([
    null,
    'item',
    { ...baseItem, id: 1 },
    { ...baseItem, title: null },
    { ...baseItem, description: 1 },
    { ...baseItem, type: 'work' },
    { ...baseItem, completedWithoutSteps: 'no' },
    { ...baseItem, createdAt: 1 },
    { ...baseItem, updatedAt: 1 },
    { ...baseItem, steps: null },
  ])('rejects an invalid item shape %#', (candidate) => {
    expect(isTrackerItem(candidate)).toBe(false)
  })

  it.each([
    null,
    'step',
    { id: 1, title: 'Do it', completed: false },
    { id: 'step', title: 1, completed: false },
    { id: 'step', title: 'Do it', completed: 'no' },
  ])('rejects an invalid checklist step shape %#', (step) => {
    expect(isTrackerItem({ ...baseItem, steps: [step] })).toBe(false)
  })
})
