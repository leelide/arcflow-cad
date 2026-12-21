import { AcApSettingManager } from './AcApSettingManager.js'

/**
 * Builds the default fallback font chain starting with the user's configured
 * default fallback font (`'simsun'` by default) followed by Traditional and
 * Simplified CJK SHX big-font fallbacks.
 */
export function acapBuildDefaultFallbackChain(primary?: string): string[] {
  const configured =
    typeof primary === 'string' && primary.trim()
      ? primary.trim()
      : AcApSettingManager.instance?.defaultFallbackFont || 'simsun'
  const base = [configured, 'chineset', 'gbcbig', 'hztxt']
  const seen = new Set<string>()
  const result: string[] = []
  for (const name of base) {
    const trimmed = name.trim()
    if (!trimmed) continue
    const key = trimmed.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(trimmed)
  }
  return result
}
