import { describe, expect, it } from 'vitest'
import { parseGroundCodeCsv } from './parseGroundCodeCsv'

describe('parseGroundCodeCsv', () => {
  it('parses one integer per row from a BOM-prefixed CSV', () => {
    const csv = '\uFEFF 8588 \r\n 9955 \r\n\r\n'

    expect(parseGroundCodeCsv(csv)).toEqual([8588n, 9955n])
  })

  it('rejects headers and non-integer values with a row number', () => {
    expect(() => parseGroundCodeCsv('GroundCodeID\n8588')).toThrow(
      'Row 1 must contain a single integer.',
    )
  })

  it('rejects multiple columns', () => {
    expect(() => parseGroundCodeCsv('8588,9955')).toThrow(
      'Row 1 must contain a single integer.',
    )
  })

  it('rejects non-integer values with a row number', () => {
    expect(() => parseGroundCodeCsv('8588\n85.88')).toThrow(
      'Row 2 must contain a single integer.',
    )
  })

  it('rejects CSVs without integer values', () => {
    expect(() => parseGroundCodeCsv('\n  \n')).toThrow(
      'CSV must contain at least one integer.',
    )
  })

  it('preserves oversized integer IDs without rounding them', () => {
    expect(parseGroundCodeCsv('12345678901234567890')).toEqual([
      12345678901234567890n,
    ])
  })
})
