import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useTokenSearch } from '../../src/hooks/tokens/useTokenSearch'
import type { Token } from '@lifi/sdk'

const mockTokens: Token[] = [
  {
    address: '0x0000000000000000000000000000000000000000',
    chainId: 1,
    symbol: 'ETH',
    decimals: 18,
    name: 'Ethereum',
    priceUSD: '2000',
    logoURI: '',
    coinKey: 'ETH',
  },
  {
    address: '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48',
    chainId: 1,
    symbol: 'USDC',
    decimals: 6,
    name: 'USD Coin',
    priceUSD: '1',
    logoURI: '',
    coinKey: 'USDC',
  },
  {
    address: '0xdac17f958d2ee523a2206206994597c13d831ec7',
    chainId: 1,
    symbol: 'USDT',
    decimals: 6,
    name: 'Tether USD',
    priceUSD: '1',
    logoURI: '',
    coinKey: 'USDT',
  },
  {
    address: '0x0000000000000000000000000000000000000000',
    chainId: 137,
    symbol: 'MATIC',
    decimals: 18,
    name: 'Polygon',
    priceUSD: '0.5',
    logoURI: '',
    coinKey: 'MATIC',
  },
  {
    address: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174',
    chainId: 137,
    symbol: 'USDC',
    decimals: 6,
    name: 'USD Coin (PoS)',
    priceUSD: '1',
    logoURI: '',
    coinKey: 'USDC',
  },
]

describe('useTokenSearch', () => {
  it('returns all tokens when query is empty', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: '' }),
    )
    expect(result.current.results).toHaveLength(5)
    expect(result.current.hasResults).toBe(true)
  })

  it('searches by symbol prefix', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: 'USD' }),
    )
    // USDC (chain 1), USDT (chain 1), and USDC (chain 137) — the third matches via name "USD Coin (PoS)"
    expect(result.current.results).toHaveLength(3)
    expect(result.current.results.every((t) => t.symbol.startsWith('USD'))).toBe(true)
  })

  it('exact symbol match ranks first', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: 'ETH' }),
    )
    expect(result.current.results[0].symbol).toBe('ETH')
  })

  it('searches by name', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: 'Tether' }),
    )
    expect(result.current.results).toHaveLength(1)
    expect(result.current.results[0].symbol).toBe('USDT')
  })

  it('filters by chainId', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: '', chainId: 137 }),
    )
    expect(result.current.results).toHaveLength(2)
    expect(result.current.results.every((t) => t.chainId === 137)).toBe(true)
  })

  it('searches by address', () => {
    const { result } = renderHook(() =>
      useTokenSearch({
        tokens: mockTokens,
        query: '0xa0b86991',
      }),
    )
    expect(result.current.results).toHaveLength(1)
    expect(result.current.results[0].symbol).toBe('USDC')
  })

  it('respects limit', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: '', limit: 2 }),
    )
    expect(result.current.results).toHaveLength(2)
  })

  it('returns hasResults false when no match', () => {
    const { result } = renderHook(() =>
      useTokenSearch({ tokens: mockTokens, query: 'NONEXISTENT' }),
    )
    expect(result.current.results).toHaveLength(0)
    expect(result.current.hasResults).toBe(false)
  })
})
