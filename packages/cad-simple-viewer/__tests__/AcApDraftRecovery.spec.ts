import {
  ACAP_MAX_AUTO_DRAFT_LENGTH,
  acapClearDraft,
  acapLoadLatestDraft,
  acapNormalizeDraftFileName,
  acapSaveDraft
} from '../src/app/AcApDraftRecovery'

describe('AcApDraftRecovery', () => {
  it('normalizes filenames to .dxf', () => {
    expect(acapNormalizeDraftFileName(undefined)).toBe('drawing.dxf')
    expect(acapNormalizeDraftFileName('  ')).toBe('drawing.dxf')
    expect(acapNormalizeDraftFileName('floor-plan.dwg')).toBe('floor-plan.dxf')
    expect(acapNormalizeDraftFileName('my.cad.dxf')).toBe('my.cad.dxf')
  })

  it('skips oversized or empty drafts without throwing', async () => {
    expect(await acapSaveDraft({ fileName: 'a.dxf', dxfContent: '' })).toBe(
      false
    )
    const huge = 'x'.repeat(ACAP_MAX_AUTO_DRAFT_LENGTH + 1)
    expect(await acapSaveDraft({ fileName: 'a.dxf', dxfContent: huge })).toBe(
      false
    )
  })

  it('gracefully no-ops when indexedDB is unavailable', async () => {
    expect(await acapLoadLatestDraft()).toBeNull()
    await expect(acapClearDraft()).resolves.toBeUndefined()
  })
})
