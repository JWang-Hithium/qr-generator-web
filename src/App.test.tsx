import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('renders the QR generator upload interface', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'QR Code Generator' }),
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText('Upload CSV'),
    ).toBeInTheDocument()
  })
})
