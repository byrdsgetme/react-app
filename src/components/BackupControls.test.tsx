import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { createTrackerBackup } from '../backup/trackerBackup'
import type { TrackerItem } from '../domain/tracker'
import BackupControls from './BackupControls'

const item: TrackerItem = {
  id: 'item-1',
  title: 'Move this list',
  description: '',
  type: 'task',
  steps: [],
  completedWithoutSteps: false,
  createdAt: '2026-08-13T00:00:00.000Z',
  updatedAt: '2026-08-13T00:00:00.000Z',
}

function backupFile(content: string, readError?: Error) {
  const file = new File([content], 'backup.json', { type: 'application/json' })
  Object.defineProperty(file, 'text', {
    configurable: true,
    value: readError
      ? vi.fn(async () => Promise.reject(readError))
      : vi.fn(async () => content),
  })
  return file
}

describe('BackupControls', () => {
  it('exports the current collection as a JSON download', async () => {
    const user = userEvent.setup()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<BackupControls items={[item]} onImport={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'Export backup' }))

    expect(URL.createObjectURL).toHaveBeenCalledOnce()
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:backup')
    expect(click).toHaveBeenCalledOnce()
    expect(screen.getByRole('status')).toHaveTextContent('Exported 1 item.')
  })

  it('asks before replacing current data and supports cancellation', async () => {
    const user = userEvent.setup()
    const onImport = vi.fn()
    render(<BackupControls items={[]} onImport={onImport} />)
    const file = backupFile(
      JSON.stringify(createTrackerBackup([item], '2026-08-13T00:00:00.000Z')),
    )

    await user.upload(screen.getByLabelText('Choose backup file'), file)
    const dialog = screen.getByRole('dialog', { name: 'Replace your current list?' })
    expect(dialog).toHaveTextContent('1 item')

    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onImport).not.toHaveBeenCalled()
  })

  it('imports valid data after confirmation', async () => {
    const user = userEvent.setup()
    const onImport = vi.fn()
    render(<BackupControls items={[]} onImport={onImport} />)
    const file = backupFile(
      JSON.stringify(createTrackerBackup([item], '2026-08-13T00:00:00.000Z')),
    )

    await user.upload(screen.getByLabelText('Choose backup file'), file)
    await user.click(screen.getByRole('button', { name: 'Replace and import' }))

    expect(onImport).toHaveBeenCalledWith([item])
    expect(screen.getByRole('status')).toHaveTextContent('Imported 1 item.')
  })

  it('allows an empty backup to clear data after confirmation', async () => {
    const user = userEvent.setup()
    const onImport = vi.fn()
    render(<BackupControls items={[item]} onImport={onImport} />)
    const file = backupFile(
      JSON.stringify(createTrackerBackup([], '2026-08-13T00:00:00.000Z')),
    )

    await user.upload(screen.getByLabelText('Choose backup file'), file)
    expect(screen.getByRole('dialog')).toHaveTextContent('0 items')
    await user.click(screen.getByRole('button', { name: 'Replace and import' }))

    expect(onImport).toHaveBeenCalledWith([])
    expect(screen.getByRole('status')).toHaveTextContent('Imported 0 items.')
  })

  it('preserves data for an invalid backup or read failure', async () => {
    const user = userEvent.setup()
    const onImport = vi.fn()
    render(<BackupControls items={[item]} onImport={onImport} />)
    const input = screen.getByLabelText('Choose backup file')

    await user.upload(input, backupFile('{broken'))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This file does not contain valid JSON.',
    )

    await user.upload(input, backupFile('', new Error('read failed')))
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The selected backup could not be read.',
    )
    expect(onImport).not.toHaveBeenCalled()
  })

  it('dismisses import confirmation with Escape', async () => {
    const user = userEvent.setup()
    render(<BackupControls items={[]} onImport={vi.fn()} />)
    const file = backupFile(
      JSON.stringify(createTrackerBackup([item], '2026-08-13T00:00:00.000Z')),
    )

    await user.upload(screen.getByLabelText('Choose backup file'), file)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
