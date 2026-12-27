// Reused because toLocaleString with options creates a new formatter on every call.
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 7 })

/**
 * Robust stringification of any value, including json and bigints.
 */
export function stringify(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'bigint') {
    return numberFormat.format(value)
  }
  if (typeof value === 'boolean') return value.toString()
  if (Array.isArray(value)) {
    return `[\n${value.map(v => indent(stringify(v), 2)).join(',\n')}\n]`
  }
  // Beware: JSON.stringify is not robustly typed since it returns undefined (not a string) for undefined:
  // More details and corner cases here: https://github.com/microsoft/TypeScript/issues/18879#issuecomment-1399758565
  if (value === null || value === undefined) return JSON.stringify(value)
  if (value instanceof Date) return value.toISOString()
  if (value instanceof Error) return `${value.name}: ${value.message}`
  if (typeof value === 'object') {
    return `{\n${Object.entries(value)
      .filter(d => d[1] !== undefined)
      .map(([k, v]) => indent(`${k}: ${stringify(v)}`, 2))
      .join(',\n')}\n}`
  }
  // Fallback to JSON.stringify for unknown types or corner cases (e.g. functions)
  return JSON.stringify(value)
}

function indent(text: string | undefined, spaces: number) {
  return text
    ?.split('\n')
    .map(line => ' '.repeat(spaces) + line)
    .join('\n')
}
