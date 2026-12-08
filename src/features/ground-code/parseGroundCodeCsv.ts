const GROUND_CODE_COLUMN = 'GroundCodeID'

export function parseGroundCodeCsv(csvText: string): bigint[] {
  const rows = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r\n?|\n/)
    .filter((row) => row.trim() !== '')
    .map((row) => row.split(',').map((value) => value.trim()))

  const [headers, ...dataRows] = rows
  const groundCodeColumn = headers?.indexOf(GROUND_CODE_COLUMN) ?? -1

  if (groundCodeColumn < 0) {
    throw new Error(`CSV must include a ${GROUND_CODE_COLUMN} column.`)
  }

  const codes: bigint[] = []

  dataRows.forEach((row, index) => {
    const value = row[groundCodeColumn] ?? ''
    if (!value) {
      return
    }

    if (!/^\d+$/.test(value)) {
      throw new Error(
        `Row ${index + 2} has an invalid ${GROUND_CODE_COLUMN} value: ${value}`,
      )
    }

    codes.push(BigInt(value))
  })

  if (codes.length === 0) {
    throw new Error(`CSV contains no values in the ${GROUND_CODE_COLUMN} column.`)
  }

  return codes
}
