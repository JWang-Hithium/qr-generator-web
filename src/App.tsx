import { useState } from 'react'
import { CsvUpload } from '@/components/csv-upload/CsvUpload'

function App() {
  const [csvFile, setCsvFile] = useState<File>()

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">QR Code Generator</h1>
        <p className="text-muted-foreground">
          Upload a formatted CSV file to generate printable QR code PDFs.
        </p>
      </div>
      <CsvUpload onFileSelected={setCsvFile} />
      {csvFile && (
        <p className="sr-only" aria-live="polite">
          Ready to use {csvFile.name}
        </p>
      )}
    </main>
  )
}

export default App
