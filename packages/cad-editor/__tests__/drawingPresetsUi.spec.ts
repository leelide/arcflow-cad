import { resolveLineTypeBackground } from '../src/component/common/lineTypeOptions'
import enEntity from '../src/locale/en/entity'
import zhEntity from '../src/locale/zh/entity'

describe('Drawing presets UI helpers & localization', () => {
  it('renders distinct CSS preview gradients for preset linetypes', () => {
    const dashed = resolveLineTypeBackground({ value: 'DASHED', label: 'DASHED' })
    const center = resolveLineTypeBackground({ value: 'CENTER', label: 'CENTER' })
    const dot = resolveLineTypeBackground({ value: 'DOT', label: 'DOT' })
    const dashdot = resolveLineTypeBackground({
      value: 'DASHDOT',
      label: 'DASHDOT'
    })
    const phantom = resolveLineTypeBackground({
      value: 'PHANTOM',
      label: 'PHANTOM'
    })
    const border = resolveLineTypeBackground({
      value: 'BORDER',
      label: 'BORDER'
    })

    expect(dashed).toContain('18px')
    expect(center).toContain('24px')
    expect(dot).toContain('3px')
    expect(dashdot).toContain('25px')
    expect(phantom).toContain('44px')
    expect(border).toContain('33px')
  })

  it('provides localized zh and en labels for dimension override groups', () => {
    expect(zhEntity.property.dimensionLinesAndArrows).toBeTruthy()
    expect(enEntity.property.dimensionLinesAndArrows).toBeTruthy()
    expect(zhEntity.property.dimblk1).toBeTruthy()
    expect(enEntity.property.dimblk1).toBeTruthy()
    expect(zhEntity.enum.ClosedFilled).toBeTruthy()
    expect(enEntity.enum.ClosedFilled).toBeTruthy()
  })
})
