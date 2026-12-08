import { degrees, PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { createQrCodePngDataUrl } from '@/features/qr-code/createQrCodePngDataUrl'

const POINTS_PER_MM = 72 / 25.4
const PAGE_SIZE_MM = 100
const QR_SIZE_MM = 36
const QR_GAP_MM = 8
const CROSSHAIR_LENGTH_MM = 5
const QR_LEFT_X_MM =
  (PAGE_SIZE_MM - QR_SIZE_MM * 2 - QR_GAP_MM) / 2
const QR_RIGHT_X_MM = QR_LEFT_X_MM + QR_SIZE_MM + QR_GAP_MM
const QR_BOTTOM_Y_MM = QR_LEFT_X_MM
const QR_TOP_Y_MM = PAGE_SIZE_MM - QR_BOTTOM_Y_MM - QR_SIZE_MM

function millimeters(value: number): number {
  return value * POINTS_PER_MM
}

type QrPlacement = {
  suffix: string
  xMm: number
  yMm: number
  rotation: number
}

const QR_PLACEMENTS: QrPlacement[] = [
  { suffix: '1', xMm: QR_LEFT_X_MM, yMm: QR_TOP_Y_MM, rotation: 0 },
  { suffix: '4', xMm: QR_RIGHT_X_MM, yMm: QR_TOP_Y_MM, rotation: 270 },
  { suffix: '2', xMm: QR_LEFT_X_MM, yMm: QR_BOTTOM_Y_MM, rotation: 90 },
  { suffix: '3', xMm: QR_RIGHT_X_MM, yMm: QR_BOTTOM_Y_MM, rotation: 180 },
]

function getImageOrigin(placement: QrPlacement) {
  switch (placement.rotation) {
    case 90:
      return { x: placement.xMm + QR_SIZE_MM, y: placement.yMm }
    case 180:
      return {
        x: placement.xMm + QR_SIZE_MM,
        y: placement.yMm + QR_SIZE_MM,
      }
    case 270:
      return { x: placement.xMm, y: placement.yMm + QR_SIZE_MM }
    default:
      return { x: placement.xMm, y: placement.yMm }
  }
}

export async function generateQuadCodePdf(
  codes: readonly bigint[],
): Promise<Uint8Array> {
  if (codes.length === 0) {
    throw new Error('CSV must contain at least one integer.')
  }

  const pdf = await PDFDocument.create({ updateMetadata: false })
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const pageSize = millimeters(PAGE_SIZE_MM)
  const qrSize = millimeters(QR_SIZE_MM)
  const crosshairLength = millimeters(CROSSHAIR_LENGTH_MM)
  const black = rgb(0, 0, 0)

  for (const code of codes) {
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
      end: { x: crosshairLength, y: pageSize / 2 },
      thickness: 0.5,
      color: black,
    })
    page.drawLine({
      start: { x: pageSize - crosshairLength, y: pageSize / 2 },
      end: { x: pageSize, y: pageSize / 2 },
      thickness: 0.5,
      color: black,
    })
    page.drawLine({
      start: { x: pageSize / 2, y: 0 },
      end: { x: pageSize / 2, y: crosshairLength },
      thickness: 0.5,
      color: black,
    })
    page.drawLine({
      start: { x: pageSize / 2, y: pageSize - crosshairLength },
      end: { x: pageSize / 2, y: pageSize },
      thickness: 0.5,
      color: black,
    })

    for (const placement of QR_PLACEMENTS) {
      const qrDataUrl = await createQrCodePngDataUrl(
        `${code}${placement.suffix}`,
      )
      const image = await pdf.embedPng(qrDataUrl)
      const origin = getImageOrigin(placement)

      page.drawImage(image, {
        x: millimeters(origin.x),
        y: millimeters(origin.y),
        width: qrSize,
        height: qrSize,
        rotate: degrees(placement.rotation),
      })
    }

    const text = String(code)
    const textWidth = font.widthOfTextAtSize(text, 12)
    page.drawText(text, {
      x: millimeters(PAGE_SIZE_MM - 5) - textWidth,
      y: millimeters(3),
      size: 12,
      font,
      color: black,
    })
  }

  return pdf.save()
}
