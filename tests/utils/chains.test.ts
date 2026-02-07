import { describe, it, expect } from 'vitest'
import {
  CHAIN_ID,
  getExplorerUrl,
  getExplorerTxUrl,
  getExplorerAddressUrl,
  getExplorerTokenUrl,
} from '../../src/utils/chains'

describe('CHAIN_ID', () => {
  it('has correct Ethereum mainnet ID', () => {
    expect(CHAIN_ID.ETHEREUM).toBe(1)
  })

  it('has correct Arbitrum ID', () => {
    expect(CHAIN_ID.ARBITRUM).toBe(42161)
  })

  it('has correct Base ID', () => {
    expect(CHAIN_ID.BASE).toBe(8453)
  })

  it('has correct Polygon ID', () => {
    expect(CHAIN_ID.POLYGON).toBe(137)
  })
})

describe('getExplorerUrl', () => {
  it('returns etherscan for Ethereum', () => {
    expect(getExplorerUrl(1)).toBe('https://etherscan.io')
  })

  it('returns arbiscan for Arbitrum', () => {
    expect(getExplorerUrl(42161)).toBe('https://arbiscan.io')
  })

  it('returns undefined for unknown chains', () => {
    expect(getExplorerUrl(999999)).toBeUndefined()
  })
})

describe('getExplorerTxUrl', () => {
  it('builds a tx URL for Ethereum', () => {
    expect(getExplorerTxUrl(1, '0xabc')).toBe('https://etherscan.io/tx/0xabc')
  })

  it('returns undefined for unknown chain', () => {
    expect(getExplorerTxUrl(999999, '0xabc')).toBeUndefined()
  })
})

describe('getExplorerAddressUrl', () => {
  it('builds an address URL', () => {
    expect(getExplorerAddressUrl(137, '0xabc')).toBe(
      'https://polygonscan.com/address/0xabc',
    )
  })
})

describe('getExplorerTokenUrl', () => {
  it('builds a token URL', () => {
    expect(getExplorerTokenUrl(8453, '0xtoken')).toBe(
      'https://basescan.org/token/0xtoken',
    )
  })
})
