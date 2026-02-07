import { describe, it, expect } from 'vitest'
import {
  WIDGET_PRESET_SWAP,
  WIDGET_PRESET_BRIDGE,
  WIDGET_PRESET_FULL,
  WIDGET_PRESET_COMPACT,
} from '../../src/widget/presets'

describe('Widget Presets', () => {
  it('WIDGET_PRESET_SWAP has compact variant and split subvariant', () => {
    expect(WIDGET_PRESET_SWAP.variant).toBe('compact')
    expect(WIDGET_PRESET_SWAP.subvariant).toBe('split')
    expect(WIDGET_PRESET_SWAP.hiddenUI).toContain('poweredBy')
  })

  it('WIDGET_PRESET_BRIDGE uses bridge split subvariant', () => {
    expect(WIDGET_PRESET_BRIDGE.variant).toBe('compact')
    expect(WIDGET_PRESET_BRIDGE.config?.subvariantOptions?.split).toBe('bridge')
  })

  it('WIDGET_PRESET_FULL uses wide variant', () => {
    expect(WIDGET_PRESET_FULL.variant).toBe('wide')
    expect(WIDGET_PRESET_FULL.subvariant).toBe('default')
  })

  it('WIDGET_PRESET_COMPACT hides wallet menu', () => {
    expect(WIDGET_PRESET_COMPACT.variant).toBe('compact')
    expect(WIDGET_PRESET_COMPACT.hiddenUI).toContain('walletMenu')
  })
})
