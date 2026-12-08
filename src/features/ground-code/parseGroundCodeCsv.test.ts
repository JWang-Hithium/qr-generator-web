import { describe, expect, it } from 'vitest'
import { parseGroundCodeCsv } from './parseGroundCodeCsv'

describe('parseGroundCodeCsv', () => {
  it('parses non-empty integer values from a BOM-prefixed CSV', () => {
    const csv =
      '\uFEFF GroundCodeID , BoxCodeID,ShelfCodeID,QuadrupleCodeID\r\n 8588 ,,,1\r\n9955,,,\r\n,,,\r\n'

    expect(parseGroundCodeCsv(csv)).toEqual([8588n, 9955n])
  })

  it('requires the English GroundCodeID column', () => {
    expect(() => parseGroundCodeCsv('地码ID\n8588')).toThrow(
      'CSV must include a GroundCodeID column.',
    )
  })

  it('rejects non-integer values with a row number', () => {
    expect(() => parseGroundCodeCsv('GroundCodeID\n85.88')).toThrow(
      'Row 2 has an invalid GroundCodeID value: 85.88',
    )
  })

  it('rejects CSVs without GroundCodeID values', () => {
    expect(() => parseGroundCodeCsv('GroundCodeID,BoxCodeID\n,1')).toThrow(
      'CSV contains no values in the GroundCodeID column.',
    )
  })

  it('preserves oversized integer IDs without rounding them', () => {
    expect(parseGroundCodeCsv('GroundCodeID\n12345678901234567890')).toEqual([
      12345678901234567890n,
    ])
  })
})
