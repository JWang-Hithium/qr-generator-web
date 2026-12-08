import { PDFDocument } from 'pdf-lib'
import QRCode from 'qrcode'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateGroundCodePdf } from './generateGroundCodePdf'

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

describe('generateGroundCodePdf', () => {
  beforeEach(() => {
    vi.mocked(QRCode.toDataURL).mockClear()
  })

  it('creates a 60 mm page per printable code and skips codes over 9 digits', async () => {
    const { bytes, skippedCount } = await generateGroundCodePdf([
      8588n,
      1234567890n,
      9955n,
    ])
    const pdf = await PDFDocument.load(bytes)
    const expectedSize = (60 * 72) / 25.4

    expect(skippedCount).toBe(1)
    expect(pdf.getPages()).toHaveLength(2)
    expect(pdf.getPages()[0].getSize().width).toBeCloseTo(expectedSize, 6)
    expect(pdf.getPages()[0].getSize().height).toBeCloseTo(expectedSize, 6)
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      1,
      '8588',
      expect.objectContaining({
        version: 1,
        errorCorrectionLevel: 'L',
        margin: 0,
        width: 210,
      }),
    )
    expect(QRCode.toDataURL).toHaveBeenNthCalledWith(
      2,
      '9955',
      expect.any(Object),
    )
  })

  it('does not create an empty PDF when every code exceeds 9 digits', async () => {
    await expect(generateGroundCodePdf([1234567890n])).rejects.toThrow(
      'GroundCode values must be 9 digits or fewer; no PDF was generated.',
    )
  })

  it('generates identical bytes for identical code input', async () => {
    const first = await generateGroundCodePdf([8588n])
    const second = await generateGroundCodePdf([8588n])

    expect(first.bytes).toEqual(second.bytes)
  })
})
