export const QR_CODE_TYPES = [
  { value: 'ground', label: 'Ground' },
  { value: 'quad', label: 'Quad' },
] as const

export type QrCodeType = (typeof QR_CODE_TYPES)[number]['value']
