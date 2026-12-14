/** Free support amounts are exact whole euros. Never remove a decimal separator or clamp an entry. */
export function parseProducerSupportAmount(input: string, min: number, max: number): number | null {
  const clean = input.trim()
  const digits = /^\d{1,3}(?:[ \u00a0\u202f]\d{3})+$/.test(clean)
    ? clean.replace(/[ \u00a0\u202f]/g, '')
    : clean
  if (!/^\d{1,8}$/.test(digits)) return null
  const value = Number(digits)
  return Number.isSafeInteger(value) && value >= min && value <= max ? value : null
}
