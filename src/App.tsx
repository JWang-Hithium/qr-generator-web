import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { CsvUpload } from '@/components/csv-upload/CsvUpload'
import { parseGroundCodeCsv } from '@/features/ground-code/parseGroundCodeCsv'
import type { QrCodeType } from '@/features/qr-code/types'

function App() {
  const [csvFile, setCsvFile] = useState<File>()
  const [selectedType, setSelectedType] = useState<QrCodeType>('ground')
  const [pdfUrl, setPdfUrl] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
      }
    }
  }, [pdfUrl])

  function handleFileSelected(file: File | undefined) {
    setCsvFile(file)
    setPdfUrl('')
    setError('')
    setMessage('')
  }

  function handleTypeChange(type: QrCodeType) {
    setSelectedType(type)
    setPdfUrl('')
    setError('')
    setMessage('')
  }

  async function handleGenerate() {
    if (!csvFile) {
      return
    }

    setIsGenerating(true)
    setError('')
    setMessage('')
    setPdfUrl('')

    try {
      const codes = parseGroundCodeCsv(await csvFile.text())
      let bytes: Uint8Array
      let resultMessage: string

      if (selectedType === 'ground') {
        const { generateGroundCodePdf } = await import(
          '@/features/ground-code/generateGroundCodePdf'
        )
        const result = await generateGroundCodePdf(codes)
        bytes = result.bytes
        resultMessage =
          result.skippedCount > 0
            ? `PDF generated. ${result.skippedCount} GroundCode value${result.skippedCount === 1 ? '' : 's'} over 9 digits were skipped.`
            : `PDF generated with ${codes.length} GroundCode QR codes.`
      } else {
        const { generateQuadCodePdf } = await import(
          '@/features/quad-code/generateQuadCodePdf'
        )
        bytes = await generateQuadCodePdf(codes)
        resultMessage = `PDF generated with ${codes.length} Quad QR codes.`
      }

      const pdfBuffer = new ArrayBuffer(bytes.byteLength)
      new Uint8Array(pdfBuffer).set(bytes)
      const pdfBlob = new Blob([pdfBuffer], { type: 'application/pdf' })
      setPdfUrl(URL.createObjectURL(pdfBlob))
      setMessage(resultMessage)
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : 'Unable to generate the GroundCode PDF.',
      )
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">QR Code Generator</h1>
        <p className="text-muted-foreground">
          Upload a CSV with one integer per row to generate a printable QR code PDF.
        </p>
      </div>
      <CsvUpload
        onFileSelected={handleFileSelected}
        onTypeChange={handleTypeChange}
        selectedType={selectedType}
      />
      <Button
        disabled={!csvFile || isGenerating}
        onClick={handleGenerate}
      >
        {isGenerating ? 'Generating PDF…' : 'Generate PDF'}
      </Button>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      )}
      {pdfUrl && (
        <a
          className="text-sm font-medium text-primary underline underline-offset-4"
          href={pdfUrl}
          download={selectedType === 'ground' ? 'GroundCode.pdf' : 'QuadrupleCode.pdf'}
        >
          Download {selectedType === 'ground' ? 'GroundCode.pdf' : 'QuadrupleCode.pdf'}
        </a>
      )}
      {csvFile && (
        <p className="sr-only" aria-live="polite">
          Ready to use {csvFile.name}
        </p>
      )}
    </main>
  )
}

export default App
