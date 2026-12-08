import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

const { qrPngDataUrl } = vi.hoisted(() => ({
  qrPngDataUrl:
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lS8AAAAASUVORK5CYII=',
}))

vi.mock('qrcode', () => ({
  default: {
    toDataURL: vi.fn().mockResolvedValue(qrPngDataUrl),
  },
}))

Object.defineProperty(URL, 'createObjectURL', {
  configurable: true,
  value: vi.fn(() => 'blob:ground-code-pdf'),
})
Object.defineProperty(URL, 'revokeObjectURL', {
  configurable: true,
  value: vi.fn(),
})

describe('App', () => {
  it('renders the QR generator upload interface', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: 'QR Code Generator' }),
    ).toBeInTheDocument()
    expect(
      screen.getByLabelText('Upload CSV'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate PDF' })).toBeDisabled()
  })

  it('generates a downloadable GroundCode PDF from the uploaded CSV', async () => {
    render(<App />)

    const file = new File(
      ['GroundCodeID,BoxCodeID,ShelfCodeID,QuadrupleCodeID\n8588,,,\n9955,,,'],
      'ID.csv',
      { type: 'text/csv' },
    )
    fireEvent.change(screen.getByLabelText('Upload CSV'), {
      target: { files: [file] },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Generate PDF' }))

    expect(
      await screen.findByRole('link', { name: 'Download GroundCode.pdf' }),
    ).toHaveAttribute('download', 'GroundCode.pdf')
    expect(screen.getByRole('status')).toHaveTextContent(
      'PDF generated with 2 GroundCode QR codes.',
    )
  })

  it('explains that non-GroundCode PDF generation is not implemented yet', () => {
    render(<App />)

    fireEvent.change(screen.getByRole('combobox', { name: 'QR code type' }), {
      target: { value: 'box' },
    })
    fireEvent.change(screen.getByLabelText('Upload CSV'), {
      target: {
        files: [new File(['GroundCodeID\n8588'], 'ID.csv', { type: 'text/csv' })],
      },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Generate PDF' }))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Box code PDFs are not available yet.',
    )
  })
})
