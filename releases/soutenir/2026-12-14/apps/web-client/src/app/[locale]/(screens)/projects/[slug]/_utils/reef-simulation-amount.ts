export const REEF_SIMULATION_PRESETS = [20, 50, 100] as const

type AmountResult = { ok: true; value: number } | { ok: false; error: 'blank' | 'format' | 'outOfRange' }

export function parseReefSimulationAmount(input: string): AmountResult {
  const normalized = input.trim()
  if (!normalized) return { ok: false, error: 'blank' }
  const ungrouped = /^\d{1,3}(?:[ \u00a0\u202f]\d{3})+$/.test(normalized)
    ? normalized.replace(/[ \u00a0\u202f]/g, '')
    : normalized
  if (!/^\d+$/.test(ungrouped)) return { ok: false, error: 'format' }
  const value = Number(ungrouped)
  if (!Number.isSafeInteger(value) || value < 1 || value > 10_000) return { ok: false, error: 'outOfRange' }
  return { ok: true, value }
}
