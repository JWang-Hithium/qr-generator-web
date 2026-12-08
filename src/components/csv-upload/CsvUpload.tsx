import { useId, useState, type ChangeEvent } from 'react'
import { Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'

type CsvUploadProps = {
  onFileSelected: (file: File) => void
}

function CsvUpload({ onFileSelected }: CsvUploadProps) {
  const inputId = useId()
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]

    if (!file) {
      return
    }

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setFileName('')
      setError('Please select a CSV file.')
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
        defaultValue="ground"
      >
        <option value="ground">Ground</option>
        <option value="box">Box</option>
        <option value="shelf">Shelf</option>
        <option value="quad">Quad</option>
      </select>
      <label
        className="mb-4 block text-sm font-medium"
        htmlFor={inputId}
      >
        Upload CSV
      </label>
      <input
        id={inputId}
        className="sr-only"
        type="file"
        accept=".csv,text/csv"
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
