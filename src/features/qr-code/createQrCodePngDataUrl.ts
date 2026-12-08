import QRCode from 'qrcode'

export async function createQrCodePngDataUrl(
  data: string,
  version?: number,
): Promise<string> {
  const options = { version, errorCorrectionLevel: 'L' as const }
  const qrCode = QRCode.create(data, options)

  return QRCode.toDataURL(data, {
    ...options,
    margin: 0,
    width: qrCode.modules.size * 10,
    color: { dark: '#000000', light: '#ffffff' },
  })
}
