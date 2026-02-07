import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PanopliaSwapProvider } from '../../src/provider/PanopliaSwapProvider'
import { useRoutes } from '../../src/hooks/swap/useRoutes'

vi.mock('@lifi/sdk', () => ({
  createConfig: vi.fn(),
  EVM: vi.fn(() => ({})),
  getRoutes: vi.fn(),
}))

const mockRoutes = [
  {
    id: 'route-1',
    toAmount: '2000000000',
    steps: [{ estimate: { executionDuration: 60 } }],
  },
  {
    id: 'route-2',
    toAmount: '2100000000',
    steps: [{ estimate: { executionDuration: 30 } }],
  },
  {
    id: 'route-3',
    toAmount: '1900000000',
    steps: [{ estimate: { executionDuration: 120 } }],
  },
]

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

describe('useRoutes', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.getRoutes).mockResolvedValue({ routes: mockRoutes } as any)
  })

  it('fetches routes and identifies best/cheapest/fastest', async () => {
    const { result } = renderHook(
      () =>
        useRoutes({
          fromChainId: 1,
          toChainId: 137,
          fromTokenAddress: '0x0000000000000000000000000000000000000000',
          toTokenAddress: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174',
          fromAmount: '1000000000000000000',
        }),
      { wrapper: createWrapper() },
    )

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.routes).toHaveLength(3)

    // Best = first route (LiFi recommended)
    expect(result.current.bestRoute?.id).toBe('route-1')

    // Cheapest = highest toAmount
    expect(result.current.cheapestRoute?.id).toBe('route-2')

    // Fastest = lowest execution duration
    expect(result.current.fastestRoute?.id).toBe('route-2')
  })

  it('does not fetch when params are incomplete', () => {
    const { result } = renderHook(
      () =>
        useRoutes({
          fromChainId: 1,
          // missing other params
        }),
      { wrapper: createWrapper() },
    )

    expect(result.current.isLoading).toBe(false)
    expect(result.current.routes).toHaveLength(0)
  })
})
