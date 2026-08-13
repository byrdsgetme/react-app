import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import {
  setPwaRegistrationState,
  updateServiceWorkerMock,
} from '../test/pwaRegisterMock'
import PwaUpdatePrompt from './PwaUpdatePrompt'

describe('PwaUpdatePrompt', () => {
  beforeEach(() => setPwaRegistrationState({}))

  it('shows and dismisses the offline-ready message', async () => {
    const user = userEvent.setup()
    setPwaRegistrationState({ offlineReady: true })
    render(<PwaUpdatePrompt />)

    expect(screen.getByText('Ready to work offline')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Got it' }))
    expect(screen.queryByText('Ready to work offline')).not.toBeInTheDocument()
  })

  it('lets the user reload for an update', async () => {
    const user = userEvent.setup()
    setPwaRegistrationState({ needRefresh: true })
    render(<PwaUpdatePrompt />)

    await user.click(screen.getByRole('button', { name: 'Reload' }))
    expect(updateServiceWorkerMock).toHaveBeenCalledWith(true)
  })

  it('lets the user postpone an update', async () => {
    const user = userEvent.setup()
    setPwaRegistrationState({ needRefresh: true })
    render(<PwaUpdatePrompt />)

    await user.click(screen.getByRole('button', { name: 'Later' }))
    expect(screen.queryByText('New version available')).not.toBeInTheDocument()
    expect(updateServiceWorkerMock).not.toHaveBeenCalled()
  })

  it('renders nothing when there is no service-worker message', () => {
    const { container } = render(<PwaUpdatePrompt />)
    expect(container).toBeEmptyDOMElement()
  })
})
