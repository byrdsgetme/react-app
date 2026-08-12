import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import App from './App'

describe('App scaffold', () => {
  it('renders the learning scaffold', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'My Button' })).toBeInTheDocument()
  })
})
