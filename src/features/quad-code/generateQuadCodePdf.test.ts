import {
  decodePDFRawStream,
  PDFArray,
  PDFDocument,
  PDFRawStream,
  PDFRef,
} from 'pdf-lib'
import QRCode from 'qrcode'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateQuadCodePdf } from './generateQuadCodePdf'

const { qrPngDataUrl } = vi.hoisted(() => ({
  qrPngDataUrl:
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lS8AAAAASUVORK5CYII=',
}))

vi.mock('qrcode', () => ({
  default: {
    create: vi.fn(() => ({ modules: { size: 21 } })),
    toDataURL: vi.fn().mockResolvedValue(qrPngDataUrl),
  },
}))

async function getPageContent(pdf: PDFDocument, pageIndex: number) {
  const contents = pdf.getPages()[pageIndex].node.Contents()
  const streams = contents instanceof PDFArray ? contents.asArray() : [contents]

  return streams
    .map((entry) => {
      const stream =
        entry instanceof PDFRef ? pdf.context.lookup(entry) : entry

      return stream instanceof PDFRawStream
        ? new TextDecoder().decode(decodePDFRawStream(stream).decode())
        : ''
    })
    .join('\n')
}

describe('generateQuadCodePdf', () => {
  beforeEach(() => {
    vi.mocked(QRCode.create).mockClear()
    vi.mocked(QRCode.toDataURL).mockClear()
  })

  it('creates one 100 mm page per code and encodes the four reference suffixes', async () => {
    const bytes = await generateQuadCodePdf([
      8588n,
      12345678901234567890n,
    ])
    const pdf = await PDFDocument.load(bytes)
    const expectedSize = (100 * 72) / 25.4

    expect(pdf.getPages()).toHaveLength(2)
    expect(pdf.getPages()[0].getSize().width).toBeCloseTo(expectedSize, 6)
    expect(pdf.getPages()[0].getSize().height).toBeCloseTo(expectedSize, 6)
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      1,
      '85881',
      expect.objectContaining({
        errorCorrectionLevel: 'L',
        margin: 0,
        width: 210,
      }),
    )
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      2,
      '85884',
      expect.any(Object),
    )
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      3,
      '85882',
      expect.any(Object),
    )
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      4,
      '85883',
      expect.any(Object),
    )
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      5,
      '123456789012345678901',
      expect.any(Object),
    )
  })

  it('places and rotates the QR codes to match the reference', async () => {
    const pdf = await PDFDocument.load(await generateQuadCodePdf([8588n]))
    const content = await getPageContent(pdf, 0)
    const imageOperations = [
      ...content.matchAll(
        /q\s+1 0 0 1\s+(-?[\d.]+)\s+(-?[\d.]+)\s+cm\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+0 0 cm\s+[\d.]+ 0 0 [\d.]+ 0 0 cm\s+1 0 0 1 0 0 cm\s+\/Image-\d+ Do/g,
      ),
    ]

    expect(imageOperations).toHaveLength(4)
    const expectedOriginMm = [
      [10, 54],
      [54, 90],
      [46, 10],
      [90, 46],
    ]
    const expectedRotations = [
      [1, 0, 0, 1],
      [0, -1, 1, 0],
      [0, 1, -1, 0],
      [-1, 0, 0, -1],
    ]

    imageOperations.forEach((operation, index) => {
      const [xMm, yMm] = expectedOriginMm[index]
      const translation = operation.slice(1, 3).map(Number)
      const rotation = operation.slice(3, 7).map(Number)

      expect(translation[0]).toBeCloseTo((xMm * 72) / 25.4, 4)
      expect(translation[1]).toBeCloseTo((yMm * 72) / 25.4, 4)
      rotation.forEach((value, matrixIndex) => {
        expect(value).toBeCloseTo(expectedRotations[index][matrixIndex], 8)
      })
    })
  })

  it('rejects an empty code list', async () => {
    await expect(generateQuadCodePdf([])).rejects.toThrow(
      'CSV must contain at least one integer.',
    )
  })
})
