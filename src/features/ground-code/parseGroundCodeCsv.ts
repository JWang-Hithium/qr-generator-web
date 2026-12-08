export function parseGroundCodeCsv(csvText: string): bigint[] {
  const rows = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r\n?|\n/)
  const codes = rows.flatMap((row, index) => {
    const value = row.trim()
    if (!value) {
      return []
    }
    if (!/^\d+$/.test(value)) {
      throw new Error(`Row ${index + 1} must contain a single integer.`)
    }

    return [BigInt(value)]
  })

  if (codes.length === 0) {
    throw new Error('CSV must contain at least one integer.')
  }

  return codes
}
