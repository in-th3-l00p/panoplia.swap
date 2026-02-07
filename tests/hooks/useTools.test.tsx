import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PanopliaSwapProvider } from '../../src/provider/PanopliaSwapProvider'
import { useTools } from '../../src/hooks/chain/useTools'

vi.mock('@lifi/sdk', () => ({
  createConfig: vi.fn(),
  EVM: vi.fn(() => ({})),
  getTools: vi.fn(),
}))

const mockToolsResponse = {
  bridges: [{ key: 'stargate', name: 'Stargate', logoURI: '', supportedChains: [] }],
  exchanges: [{ key: 'uniswap', name: 'Uniswap', logoURI: '', supportedChains: [] }],
}

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <PanopliaSwapProvider
          integrator="test-app"
          wagmiConfig={{ getClient: vi.fn() } as any}
        >
          {children}
        </PanopliaSwapProvider>
      </QueryClientProvider>
    )
  }
}

describe('useTools', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.getTools).mockResolvedValue(mockToolsResponse as any)
  })

  it('fetches bridges and exchanges', async () => {
    const { result } = renderHook(() => useTools(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.bridges).toHaveLength(1)
    expect(result.current.bridges[0].key).toBe('stargate')
    expect(result.current.exchanges).toHaveLength(1)
    expect(result.current.exchanges[0].key).toBe('uniswap')
  })
})
