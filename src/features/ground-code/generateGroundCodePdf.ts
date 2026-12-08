import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import QRCode from 'qrcode'

const POINTS_PER_MM = 72 / 25.4
const PAGE_SIZE_MM = 60
const BORDER_SIZE_MM = 54
const QR_SIZE_MM = 36
const MAX_CODE_LENGTH = 9

function millimeters(value: number): number {
  return value * POINTS_PER_MM
}

export type GroundCodePdfResult = {
  bytes: Uint8Array
  skippedCount: number
}

export async function generateGroundCodePdf(
  codes: readonly bigint[],
): Promise<GroundCodePdfResult> {
  const printableCodes = codes.filter(
    (code) => String(code).length <= MAX_CODE_LENGTH,
  )
  const skippedCount = codes.length - printableCodes.length

  if (printableCodes.length === 0) {
    throw new Error(
      'GroundCode values must be 9 digits or fewer; no PDF was generated.',
    )
  }

  const pdf = await PDFDocument.create({ updateMetadata: false })
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const pageSize = millimeters(PAGE_SIZE_MM)
  const borderSize = millimeters(BORDER_SIZE_MM)
  const borderOffset = (pageSize - borderSize) / 2
  const qrSize = millimeters(QR_SIZE_MM)
  const qrOffset = (pageSize - qrSize) / 2
  const lineLength = millimeters(10)

  for (const code of printableCodes) {
    const page = pdf.addPage([pageSize, pageSize])
    page.drawRectangle({
      x: 0,
      y: 0,
      width: pageSize,
      height: pageSize,
      color: rgb(1, 1, 1),
    })

    page.drawLine({
      start: { x: 0, y: pageSize / 2 },
      end: { x: lineLength, y: pageSize / 2 },
      thickness: 0.5,
      color: rgb(0, 0, 0),
    })
    page.drawLine({
      start: { x: pageSize - lineLength, y: pageSize / 2 },
      end: { x: pageSize, y: pageSize / 2 },
      thickness: 0.5,
      color: rgb(0, 0, 0),
    })
    page.drawLine({
      start: { x: pageSize / 2, y: 0 },
      end: { x: pageSize / 2, y: lineLength },
      thickness: 0.5,
      color: rgb(0, 0, 0),
    })
    page.drawLine({
      start: { x: pageSize / 2, y: pageSize - lineLength },
      end: { x: pageSize / 2, y: pageSize },
      thickness: 0.5,
      color: rgb(0, 0, 0),
    })
    page.drawRectangle({
      x: borderOffset,
      y: borderOffset,
      width: borderSize,
      height: borderSize,
      borderColor: rgb(0, 0, 0),
      borderWidth: 0.5,
    })

    const qrDataUrl = await QRCode.toDataURL(String(code), {
      version: 1,
      errorCorrectionLevel: 'L',
      margin: 0,
      width: 210,
      color: { dark: '#000000', light: '#ffffff' },
    })
    const qrImage = await pdf.embedPng(qrDataUrl)
    page.drawImage(qrImage, {
      x: qrOffset,
      y: qrOffset,
      width: qrSize,
      height: qrSize,
    })

    const text = String(code)
    const textWidth = font.widthOfTextAtSize(text, 12)
    page.drawText(text, {
      x: millimeters(BORDER_SIZE_MM + 2) - textWidth,
      y: millimeters(4),
      size: 12,
      font,
      color: rgb(0, 0, 0),
    })
  }

  return { bytes: await pdf.save(), skippedCount }
}
