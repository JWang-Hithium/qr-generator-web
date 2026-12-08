import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the starter content and shadcn button', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'React + shadcn/ui' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Get started' }),
    ).toBeInTheDocument()
  })
})
