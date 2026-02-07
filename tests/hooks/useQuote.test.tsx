import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PanopliaSwapProvider } from '../../src/provider/PanopliaSwapProvider'
import { useQuote } from '../../src/hooks/swap/useQuote'

vi.mock('@lifi/sdk', () => ({
  createConfig: vi.fn(),
  EVM: vi.fn(() => ({})),
  getQuote: vi.fn(),
  convertQuoteToRoute: vi.fn(),
}))

const mockRoute = {
  id: 'route-1',
  fromChainId: 1,
  toChainId: 137,
  fromAmount: '1000000000000000000',
  toAmount: '2000000000',
  steps: [],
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

describe('useQuote', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.getQuote).mockResolvedValue({} as any)
    vi.mocked(sdk.convertQuoteToRoute).mockReturnValue(mockRoute as any)
  })

  it('fetches a quote when all params are provided', async () => {
    const { result } = renderHook(
      () =>
        useQuote({
          fromChain: 1,
          toChain: 137,
          fromToken: '0x0000000000000000000000000000000000000000',
          toToken: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174',
          fromAmount: '1000000000000000000',
          fromAddress: '0x1234567890abcdef1234567890abcdef12345678',
        }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.quote).toEqual(mockRoute)
    expect(result.current.error).toBeNull()
  })

  it('does not fetch when params are missing', () => {
    const { result } = renderHook(
      () =>
        useQuote({
          fromChain: 1,
          // missing other params
        }),
      { wrapper: createWrapper() },
    )

    expect(result.current.isLoading).toBe(false)
    expect(result.current.quote).toBeUndefined()
  })

  it('does not fetch when fromAmount is "0"', () => {
    const { result } = renderHook(
      () =>
        useQuote({
          fromChain: 1,
          toChain: 137,
          fromToken: '0x0000000000000000000000000000000000000000',
          toToken: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174',
          fromAmount: '0',
          fromAddress: '0x1234567890abcdef1234567890abcdef12345678',
        }),
      { wrapper: createWrapper() },
    )

    expect(result.current.isLoading).toBe(false)
    expect(result.current.quote).toBeUndefined()
  })
})
