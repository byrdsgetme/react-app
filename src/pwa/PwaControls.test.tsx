import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import PwaControls from './PwaControls'

function installEvent(outcome: 'accepted' | 'dismissed' = 'accepted') {
  const event = new Event('beforeinstallprompt')
  return Object.assign(event, {
    prompt: vi.fn(async () => undefined),
    userChoice: Promise.resolve({ outcome, platform: 'web' }),
  })
}

describe('PwaControls', () => {
  it('offers installation and hides the action after a choice', async () => {
    const user = userEvent.setup()
    render(<PwaControls />)
    const event = installEvent()

    act(() => window.dispatchEvent(event))
    await user.click(screen.getByRole('button', { name: 'Install app' }))

    expect(event.prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
  })

  it('hides installation after the appinstalled event', () => {
    render(<PwaControls />)
    act(() => window.dispatchEvent(installEvent()))
    expect(screen.getByRole('button', { name: 'Install app' })).toBeVisible()

    act(() => window.dispatchEvent(new Event('appinstalled')))
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
  })

  it('allows the browser installation prompt to be dismissed', async () => {
    const user = userEvent.setup()
    render(<PwaControls />)
    const event = installEvent('dismissed')

    act(() => window.dispatchEvent(event))
    await user.click(screen.getByRole('button', { name: 'Install app' }))

    expect(event.prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Install app' })).not.toBeInTheDocument()
  })

  it('tracks offline and online browser events', () => {
    render(<PwaControls />)
    act(() => window.dispatchEvent(new Event('offline')))
    expect(screen.getByRole('status')).toHaveTextContent('Offline')

    act(() => window.dispatchEvent(new Event('online')))
    expect(screen.queryByText('Offline')).not.toBeInTheDocument()
  })

  it('starts offline when the browser reports no connection', () => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: false })
    render(<PwaControls />)
    expect(screen.getByRole('status')).toHaveTextContent('Offline')
  })
})
