import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CsvUpload } from './CsvUpload'

describe('CsvUpload', () => {
  it('allows selecting a QR code type', () => {
    const onTypeChange = vi.fn()
    render(
      <CsvUpload
        onFileSelected={vi.fn()}
        onTypeChange={onTypeChange}
        selectedType="ground"
      />,
    )

    const typeSelect = screen.getByRole('combobox', { name: 'QR code type' })

    expect(typeSelect).toHaveValue('ground')
    expect(
      screen.getByRole('link', { name: 'Download example CSV' }),
    ).toHaveAttribute('download', 'example.csv')
    expect(screen.getByRole('option', { name: 'Ground' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Quad' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Box' })).not.toBeInTheDocument()
    expect(screen.queryByRole('option', { name: 'Shelf' })).not.toBeInTheDocument()

    fireEvent.change(typeSelect, { target: { value: 'quad' } })

    expect(onTypeChange).toHaveBeenCalledWith('quad')
  })

  it('shows the selected CSV file name', () => {
    const onFileSelected = vi.fn()
    render(
      <CsvUpload
        onFileSelected={onFileSelected}
        onTypeChange={vi.fn()}
        selectedType="ground"
      />,
    )

    const input = screen.getByLabelText('Upload CSV')
    const file = new File(['8588'], 'ID.csv', {
      type: 'text/csv',
    })

    fireEvent.change(input, { target: { files: [file] } })

    expect(onFileSelected).toHaveBeenCalledWith(file)
    expect(screen.getByText('Selected: ID.csv')).toBeInTheDocument()
  })

  it('rejects non-CSV files', () => {
    render(
      <CsvUpload
        onFileSelected={vi.fn()}
        onTypeChange={vi.fn()}
        selectedType="ground"
      />,
    )

    const input = screen.getByLabelText('Upload CSV')
    const file = new File(['plain text'], 'notes.txt', {
      type: 'text/plain',
    })

    fireEvent.change(input, { target: { files: [file] } })

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please select a CSV file.',
    )
  })
})
