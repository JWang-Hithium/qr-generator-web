import { useId, useState, type ChangeEvent } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  QR_CODE_TYPES,
  type QrCodeType,
} from '@/features/qr-code/types'

type CsvUploadProps = {
  onFileSelected: (file: File | undefined) => void
  onTypeChange: (type: QrCodeType) => void
  selectedType: QrCodeType
}

function CsvUpload({
  onFileSelected,
  onTypeChange,
  selectedType,
}: CsvUploadProps) {
  const inputId = useId()
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')

  function handleTypeChange(event: ChangeEvent<HTMLSelectElement>) {
    const type = QR_CODE_TYPES.find(
      (option) => option.value === event.currentTarget.value,
    )
    if (type) {
      onTypeChange(type.value)
    }
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]

    if (!file) {
      return
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setFileName('')
      setError('Please select a CSV file.')
      onFileSelected(undefined)
      event.currentTarget.value = ''
      return
    }

    setFileName(file.name)
    setError('')
    onFileSelected(file)
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-left">
      <label
        className="mb-2 block text-sm font-medium"
        htmlFor={`${inputId}-type`}
      >
        QR code type
      </label>
      <select
        id={`${inputId}-type`}
        className="mb-6 h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        value={selectedType}
        onChange={handleTypeChange}
      >
        {QR_CODE_TYPES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <label
        className="mb-4 block text-sm font-medium"
        htmlFor={inputId}
      >
        Upload CSV
      </label>
      <p
        id={`${inputId}-hint`}
        className="mb-3 text-sm text-muted-foreground"
      >
        One integer per row, no header.
      </p>
      <a
        className="mb-4 block text-sm font-medium text-primary underline underline-offset-4"
        href={`${import.meta.env.BASE_URL}example.csv`}
        download="example.csv"
      >
        Download example CSV
      </a>
      <input
        id={inputId}
        className="sr-only"
        type="file"
        accept=".csv,text/csv"
        aria-describedby={`${inputId}-hint`}
        onChange={handleChange}
      />
      <Button asChild>
        <label htmlFor={inputId} className="cursor-pointer">
          <Upload />
          Choose CSV file
        </label>
      </Button>
      {fileName && (
        <p className="mt-4 text-sm text-muted-foreground">
          Selected: {fileName}
        </p>
      )}
      {error && (
        <p className="mt-4 text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export { CsvUpload }
