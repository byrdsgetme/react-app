import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import App from './App'
import { type TrackerItem } from './domain/tracker'
import { TRACKER_STORAGE_KEY } from './storage/trackerStorage'

const savedTask: TrackerItem = {
  id: 'saved-task',
  title: 'Learn reducers',
  description: 'Practice immutable state updates.',
  type: 'task',
  steps: [
    { id: 'read', title: 'Read the guide', completed: true },
    { id: 'practice', title: 'Build an example', completed: false },
  ],
  completedWithoutSteps: false,
  createdAt: '2026-08-12T09:00:00.000Z',
  updatedAt: '2026-08-12T09:00:00.000Z',
}

const savedFun: TrackerItem = {
  id: 'saved-fun',
  title: 'Try pottery',
  description: '',
  type: 'fun',
  steps: [],
  completedWithoutSteps: true,
  createdAt: '2026-08-12T10:00:00.000Z',
  updatedAt: '2026-08-12T10:00:00.000Z',
}

function seed(items: TrackerItem[]) {
  localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(items))
}

async function openCreateModal(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Add something' }))
  return screen.getByRole('dialog', { name: 'Add something new' })
}

describe('Do & Enjoy dashboard', () => {
  it('shows the first-item empty state and opens and closes the editor', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(screen.getByText('Your list is wide open')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Add your first item' }))
    expect(screen.getByRole('dialog', { name: 'Add something new' })).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('validates a blank title and clears the error while typing', async () => {
    const user = userEvent.setup()
    render(<App />)

    const dialog = await openCreateModal(user)
    await user.type(within(dialog).getByLabelText(/Title/), '   ')
    await user.click(within(dialog).getByRole('button', { name: 'Create item' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Give this item a short title before saving.',
    )
    await user.type(within(dialog).getByLabelText(/Title/), 'Learn React')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('creates a normalized task with editable checklist rows', async () => {
    const user = userEvent.setup()
    render(<App />)

    const dialog = await openCreateModal(user)
    await user.type(within(dialog).getByLabelText(/Title/), '  Learn hooks  ')
    await user.type(
      within(dialog).getByLabelText(/Description/),
      '  Start with state.  ',
    )
    await user.click(within(dialog).getByRole('button', { name: /Add step/ }))
    await user.type(within(dialog).getByLabelText('Step 1'), 'Read the docs')
    await user.click(within(dialog).getByRole('button', { name: /Add step/ }))
    await user.type(within(dialog).getByLabelText('Step 2'), 'Temporary step')
    await user.click(
      within(dialog).getByRole('button', { name: 'Remove step 2' }),
    )
    await user.click(within(dialog).getByRole('button', { name: 'Create item' }))

    const card = screen.getByRole('article')
    expect(within(card).getByRole('heading', { name: 'Learn hooks' })).toBeVisible()
    expect(within(card).getByText('Start with state.')).toBeVisible()
    expect(within(card).getByLabelText('Read the docs')).not.toBeChecked()
    expect(within(card).queryByText('Temporary step')).not.toBeInTheDocument()
    expect(localStorage.getItem(TRACKER_STORAGE_KEY)).toContain('Learn hooks')
  })

  it('updates checklist progress and persists the new state', async () => {
    const user = userEvent.setup()
    seed([savedTask])
    render(<App />)

    const progress = screen.getByRole('progressbar', {
      name: 'Learn reducers progress',
    })
    const card = screen.getByRole('article')
    expect(progress).toHaveAttribute('aria-valuenow', '50')
    expect(within(card).getByText('In progress')).toBeVisible()

    await user.click(screen.getByLabelText('Build an example'))

    expect(progress).toHaveAttribute('aria-valuenow', '100')
    expect(within(card).getByText('Completed')).toBeVisible()
    expect(localStorage.getItem(TRACKER_STORAGE_KEY)).toContain(
      '"completed":true',
    )
  })

  it('creates, completes, and reopens a checklist-free fun item', async () => {
    const user = userEvent.setup()
    render(<App />)

    const dialog = await openCreateModal(user)
    await user.type(within(dialog).getByLabelText(/Title/), 'Watch a comedy')
    await user.selectOptions(within(dialog).getByLabelText('Type'), 'fun')
    await user.click(within(dialog).getByRole('button', { name: 'Create item' }))

    const card = screen.getByRole('article')
    expect(within(card).getByText('Fun')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Mark complete' }))
    expect(within(card).getByText('Completed')).toBeVisible()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')

    await user.click(screen.getByRole('button', { name: 'Reopen item' }))
    expect(within(card).getByText('Todo')).toBeVisible()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  })

  it('edits an item and can cancel a later edit without changes', async () => {
    const user = userEvent.setup()
    seed([savedTask])
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Edit Learn reducers' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit item' })
    const title = within(dialog).getByLabelText(/Title/)
    await user.clear(title)
    await user.type(title, 'Plan a game night')
    await user.selectOptions(within(dialog).getByLabelText('Type'), 'fun')
    await user.click(within(dialog).getByRole('button', { name: 'Remove step 2' }))
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    const card = screen.getByRole('article')
    expect(within(card).getByText('Plan a game night')).toBeVisible()
    expect(within(card).getByText('Fun')).toBeVisible()
    expect(screen.queryByText('Build an example')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Edit Plan a game night' }))
    await user.clear(screen.getByLabelText(/Title/))
    await user.type(screen.getByLabelText(/Title/), 'Do not save this')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByText('Plan a game night')).toBeVisible()
    expect(screen.queryByText('Do not save this')).not.toBeInTheDocument()
  })

  it('removes the final step and resets the item to an incomplete standalone item', async () => {
    const user = userEvent.setup()
    seed([{ ...savedTask, steps: [savedTask.steps[0]], completedWithoutSteps: true }])
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Edit Learn reducers' }))
    await user.click(screen.getByRole('button', { name: 'Remove step 1' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(screen.getByRole('button', { name: 'Mark complete' })).toBeVisible()
    expect(within(screen.getByRole('article')).getByText('Todo')).toBeVisible()
  })

  it('combines type and status filters and clears them', async () => {
    const user = userEvent.setup()
    seed([savedFun, savedTask])
    render(<App />)

    await user.selectOptions(screen.getByLabelText('Type'), 'fun')
    await user.selectOptions(screen.getByLabelText('Status'), 'completed')

    expect(screen.getByText('Try pottery')).toBeVisible()
    expect(screen.queryByText('Learn reducers')).not.toBeInTheDocument()
    expect(screen.getByText('1 item')).toBeVisible()

    await user.selectOptions(screen.getByLabelText('Status'), 'todo')
    expect(screen.getByText('Nothing matches those filters')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByText('Try pottery')).toBeVisible()
    expect(screen.getByText('Learn reducers')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Clear filters' })).toBeDisabled()
  })

  it('cancels and confirms deletion', async () => {
    const user = userEvent.setup()
    seed([savedTask])
    render(<App />)

    await user.click(screen.getByRole('button', { name: 'Delete Learn reducers' }))
    expect(screen.getByRole('dialog', { name: /Delete “Learn reducers”/ })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Keep it' }))
    expect(screen.getByText('Learn reducers')).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Delete Learn reducers' }))
    await user.click(screen.getByRole('button', { name: 'Delete item' }))

    expect(screen.queryByText('Learn reducers')).not.toBeInTheDocument()
    expect(screen.getByText('Your list is wide open')).toBeVisible()
    expect(localStorage.getItem(TRACKER_STORAGE_KEY)).toBe('[]')
  })

  it('dismisses editor and delete dialogs with Escape', async () => {
    const user = userEvent.setup()
    seed([savedTask])
    render(<App />)

    await openCreateModal(user)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Delete Learn reducers' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Learn reducers')).toBeVisible()
  })

  it('falls back safely when persisted JSON is malformed', () => {
    localStorage.setItem(TRACKER_STORAGE_KEY, '{broken')
    render(<App />)

    expect(screen.getByText('Your list is wide open')).toBeVisible()
    expect(localStorage.getItem(TRACKER_STORAGE_KEY)).toBe('[]')
  })
})
