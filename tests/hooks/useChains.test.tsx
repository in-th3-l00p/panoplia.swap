import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PanopliaSwapProvider } from '../../src/provider/PanopliaSwapProvider'
import { useChains } from '../../src/hooks/chain/useChains'
import type { ExtendedChain } from '@lifi/sdk'

vi.mock('@lifi/sdk', () => ({
  createConfig: vi.fn(),
  EVM: vi.fn(() => ({})),
  ChainType: { EVM: 'EVM', SVM: 'SVM', MVM: 'MVM', UTXO: 'UTXO', TVM: 'TVM' },
  getChains: vi.fn(),
}))

const mockChains: ExtendedChain[] = [
  {
    id: 1,
    key: 'eth',
    chainType: 'EVM',
    name: 'Ethereum',
    coin: 'ETH',
    mainnet: true,
    logoURI: '',
    nativeToken: {
      address: '0x0000000000000000000000000000000000000000',
      chainId: 1,
      symbol: 'ETH',
      decimals: 18,
      name: 'Ethereum',
      priceUSD: '2000',
      logoURI: '',
      coinKey: 'ETH',
    },
    metamask: { chainId: '0x1', chainName: 'Ethereum', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: [], blockExplorerUrls: [] },
  } as unknown as ExtendedChain,
  {
    id: 137,
    key: 'pol',
    chainType: 'EVM',
    name: 'Polygon',
    coin: 'MATIC',
    mainnet: true,
    logoURI: '',
    nativeToken: {
      address: '0x0000000000000000000000000000000000000000',
      chainId: 137,
      symbol: 'MATIC',
      decimals: 18,
      name: 'Polygon',
      priceUSD: '0.5',
      logoURI: '',
      coinKey: 'MATIC',
    },
    metamask: { chainId: '0x89', chainName: 'Polygon', nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 }, rpcUrls: [], blockExplorerUrls: [] },
  } as unknown as ExtendedChain,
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

describe('useChains', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.getChains).mockResolvedValue(mockChains)
  })

  it('fetches and returns chains', async () => {
    const { result } = renderHook(() => useChains(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.chains).toHaveLength(2)
    expect(result.current.chains[0].name).toBe('Ethereum')
  })

  it('getChain finds a chain by ID', async () => {
    const { result } = renderHook(() => useChains(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.chains).toHaveLength(2)
    })

    const polygon = result.current.getChain(137)
    expect(polygon?.name).toBe('Polygon')
  })

  it('getChain returns undefined for unknown chain', async () => {
    const { result } = renderHook(() => useChains(), {
      wrapper: createWrapper(),
    })

    await waitFor(() => {
      expect(result.current.chains).toHaveLength(2)
    })

    expect(result.current.getChain(999)).toBeUndefined()
  })
})
