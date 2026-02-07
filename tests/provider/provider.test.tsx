import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import React from 'react'
import { PanopliaSwapProvider } from '../../src/provider/PanopliaSwapProvider'
import { usePanopliaSwap } from '../../src/provider/context'

// Mock LiFi SDK
vi.mock('@lifi/sdk', () => ({
  createConfig: vi.fn(),
  EVM: vi.fn(() => ({})),
}))

const mockWagmiConfig = {
  getClient: vi.fn(),
} as any

function createWrapper(props?: Record<string, unknown>) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <PanopliaSwapProvider
        integrator="test-app"
        wagmiConfig={mockWagmiConfig}
        {...props}
      >
        {children}
      </PanopliaSwapProvider>
    )
  }
}

describe('PanopliaSwapProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('provides initialized context', () => {
    const { result } = renderHook(() => usePanopliaSwap(), {
      wrapper: createWrapper(),
    })

    expect(result.current.initialized).toBe(true)
    expect(result.current.config.integrator).toBe('test-app')
  })

  it('passes config values through context', () => {
    const { result } = renderHook(() => usePanopliaSwap(), {
      wrapper: createWrapper({ apiKey: 'test-key', fee: 0.03 }),
    })

    expect(result.current.config.apiKey).toBe('test-key')
    expect(result.current.config.fee).toBe(0.03)
  })

  it('throws when usePanopliaSwap is used outside provider', () => {
    expect(() => {
      renderHook(() => usePanopliaSwap())
    }).toThrow('usePanopliaSwap must be used within a <PanopliaSwapProvider>')
  })

  it('initializes LiFi SDK with createConfig', async () => {
    const { createConfig } = await import('@lifi/sdk')

    renderHook(() => usePanopliaSwap(), {
      wrapper: createWrapper(),
    })

    expect(createConfig).toHaveBeenCalledWith(
      expect.objectContaining({
        integrator: 'test-app',
      }),
    )
  })
})
