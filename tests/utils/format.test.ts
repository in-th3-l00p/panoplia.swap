import { describe, it, expect } from 'vitest'
import {
  formatTokenAmount,
  formatUsd,
  truncateAddress,
  formatCompactNumber,
  formatDuration,
} from '../../src/utils/format'

describe('formatTokenAmount', () => {
  it('formats a whole number with no decimals', () => {
    expect(formatTokenAmount(1000000000000000000n, 18)).toBe('1')
  })

  it('formats a fractional amount', () => {
    expect(formatTokenAmount(1500000000000000000n, 18)).toBe('1.5')
  })

  it('respects precision parameter', () => {
    expect(formatTokenAmount(1123456789012345678n, 18, 4)).toBe('1.1234')
  })

  it('handles zero', () => {
    expect(formatTokenAmount(0n, 18)).toBe('0')
  })

  it('handles string input', () => {
    expect(formatTokenAmount('1000000000000000000', 18)).toBe('1')
  })

  it('handles 6-decimal tokens (USDC-style)', () => {
    expect(formatTokenAmount(1500000n, 6)).toBe('1.5')
  })

  it('removes trailing zeros from fractional part', () => {
    expect(formatTokenAmount(1100000000000000000n, 18)).toBe('1.1')
  })

  it('handles very small amounts', () => {
    const result = formatTokenAmount(1000000000000n, 18, 8)
    expect(result).toBe('0.000001')
  })
})

describe('formatUsd', () => {
  it('formats a dollar amount', () => {
    expect(formatUsd(1234.56)).toBe('$1,234.56')
  })

  it('formats zero', () => {
    expect(formatUsd(0)).toBe('$0.00')
  })

  it('formats small amounts', () => {
    expect(formatUsd(0.99)).toBe('$0.99')
  })
})

describe('truncateAddress', () => {
  it('truncates a standard Ethereum address', () => {
    expect(truncateAddress('0x1234567890abcdef1234567890abcdef12345678')).toBe(
      '0x1234...5678',
    )
  })

  it('returns short strings unchanged', () => {
    expect(truncateAddress('0x1234')).toBe('0x1234')
  })

  it('supports custom start/end lengths', () => {
    expect(
      truncateAddress('0x1234567890abcdef1234567890abcdef12345678', 10, 6),
    ).toBe('0x12345678...345678')
  })
})

describe('formatCompactNumber', () => {
  it('formats billions', () => {
    expect(formatCompactNumber(1_500_000_000)).toBe('1.5B')
  })

  it('formats millions', () => {
    expect(formatCompactNumber(2_300_000)).toBe('2.3M')
  })

  it('formats thousands', () => {
    expect(formatCompactNumber(45_000)).toBe('45.0K')
  })

  it('formats small numbers', () => {
    expect(formatCompactNumber(123.45)).toBe('123.45')
  })
})

describe('formatDuration', () => {
  it('formats seconds only', () => {
    expect(formatDuration(45)).toBe('45s')
  })

  it('formats minutes and seconds', () => {
    expect(formatDuration(125)).toBe('2m 5s')
  })

  it('formats hours and minutes', () => {
    expect(formatDuration(3665)).toBe('1h 1m')
  })
})
