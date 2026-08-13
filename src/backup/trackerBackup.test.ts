import { describe, expect, it } from 'vitest'

import type { TrackerItem } from '../domain/tracker'
import {
  createTrackerBackup,
  getTrackerBackupFilename,
  parseTrackerBackup,
  serializeTrackerBackup,
} from './trackerBackup'

const item: TrackerItem = {
  id: 'item-1',
  title: 'Plan a picnic',
  description: '',
  type: 'fun',
  steps: [{ id: 'step-1', title: 'Pack snacks', completed: false }],
  completedWithoutSteps: false,
  createdAt: '2026-08-13T00:00:00.000Z',
  updatedAt: '2026-08-13T00:00:00.000Z',
}

describe('tracker backups', () => {
  it('creates and serializes the exact versioned envelope', () => {
    const backup = createTrackerBackup([item], '2026-08-13T12:30:00.000Z')

    expect(backup).toEqual({
      format: 'do-and-enjoy-backup',
      version: 1,
      exportedAt: '2026-08-13T12:30:00.000Z',
      items: [item],
    })
    expect(JSON.parse(serializeTrackerBackup(backup))).toEqual(backup)
    expect(getTrackerBackupFilename(backup.exportedAt)).toBe(
      'do-and-enjoy-backup-2026-08-13.json',
    )
  })

  it('uses the current time when a timestamp is not supplied', () => {
    expect(Number.isNaN(Date.parse(createTrackerBackup([]).exportedAt))).toBe(false)
  })

  it('parses valid populated and empty backups', () => {
    const populated = createTrackerBackup([item], '2026-08-13T12:30:00.000Z')
    const empty = createTrackerBackup([], '2026-08-13T12:30:00.000Z')

    expect(parseTrackerBackup(JSON.stringify(populated))).toEqual({
      ok: true,
      backup: populated,
    })
    expect(parseTrackerBackup(JSON.stringify(empty))).toEqual({
      ok: true,
      backup: empty,
    })
  })

  it('rejects malformed JSON and non-object values', () => {
    expect(parseTrackerBackup('{broken')).toEqual({
      ok: false,
      error: 'This file does not contain valid JSON.',
    })
    expect(parseTrackerBackup('null')).toEqual({
      ok: false,
      error: 'This is not a Do & Enjoy backup.',
    })
    expect(parseTrackerBackup('[]')).toEqual({
      ok: false,
      error: 'This is not a Do & Enjoy backup.',
    })
  })

  it('rejects another format and unsupported versions', () => {
    const backup = createTrackerBackup([], '2026-08-13T12:30:00.000Z')
    expect(parseTrackerBackup(JSON.stringify({ ...backup, format: 'other' }))).toEqual({
      ok: false,
      error: 'This is not a Do & Enjoy backup.',
    })
    expect(parseTrackerBackup(JSON.stringify({ ...backup, version: 2 }))).toEqual({
      ok: false,
      error: 'This backup version is not supported.',
    })
  })

  it.each([
    { exportedAt: 1 },
    { exportedAt: 'not-a-date' },
    { items: null },
    { items: [{ ...item, type: 'work' }] },
  ])('rejects invalid tracker data %#', (change) => {
    const backup = createTrackerBackup([item], '2026-08-13T12:30:00.000Z')
    expect(parseTrackerBackup(JSON.stringify({ ...backup, ...change }))).toEqual({
      ok: false,
      error: 'This backup contains invalid tracker data.',
    })
  })
})
