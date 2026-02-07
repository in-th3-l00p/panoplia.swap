import { describe, it, expect } from 'vitest'
import {
  toSmallestUnit,
  fromSmallestUnit,
  parseAmountInput,
  applySlippage,
} from '../../src/utils/amounts'

describe('toSmallestUnit', () => {
  it('converts a whole number', () => {
    expect(toSmallestUnit('1', 18)).toBe(1000000000000000000n)
  })

  it('converts a fractional number', () => {
    expect(toSmallestUnit('1.5', 18)).toBe(1500000000000000000n)
  })

  it('converts zero', () => {
    expect(toSmallestUnit('0', 18)).toBe(0n)
  })

  it('handles 6-decimal tokens', () => {
    expect(toSmallestUnit('100.5', 6)).toBe(100500000n)
  })

  it('truncates excess decimals', () => {
    expect(toSmallestUnit('1.1234567', 6)).toBe(1123456n)
  })

  it('handles no fractional part', () => {
    expect(toSmallestUnit('42', 18)).toBe(42000000000000000000n)
  })
})

describe('fromSmallestUnit', () => {
  it('converts a whole number', () => {
    expect(fromSmallestUnit(1000000000000000000n, 18)).toBe('1')
  })

  it('converts a fractional number', () => {
    expect(fromSmallestUnit(1500000000000000000n, 18)).toBe('1.5')
  })

  it('converts zero', () => {
    expect(fromSmallestUnit(0n, 18)).toBe('0')
  })

  it('handles string input', () => {
    expect(fromSmallestUnit('1000000', 6)).toBe('1')
  })

  it('handles negative values', () => {
    expect(fromSmallestUnit(-1500000000000000000n, 18)).toBe('-1.5')
  })

  it('removes trailing zeros', () => {
    expect(fromSmallestUnit(1100000000000000000n, 18)).toBe('1.1')
  })
})

describe('parseAmountInput', () => {
  it('parses a valid integer', () => {
    expect(parseAmountInput('42')).toBe('42')
  })

  it('parses a valid decimal', () => {
    expect(parseAmountInput('1.5')).toBe('1.5')
  })

  it('strips whitespace and commas', () => {
    expect(parseAmountInput(' 1,000.50 ')).toBe('1000.50')
  })

  it('rejects empty string', () => {
    expect(parseAmountInput('')).toBeNull()
  })

  it('rejects non-numeric input', () => {
    expect(parseAmountInput('abc')).toBeNull()
  })

  it('rejects negative numbers', () => {
    expect(parseAmountInput('-5')).toBeNull()
  })

  it('removes leading zeros', () => {
    expect(parseAmountInput('007')).toBe('7')
  })

  it('keeps "0" as valid', () => {
    expect(parseAmountInput('0')).toBe('0')
  })

  it('keeps "0.5" correctly', () => {
    expect(parseAmountInput('0.5')).toBe('0.5')
  })
})

describe('applySlippage', () => {
  it('applies 0.5% slippage', () => {
    expect(applySlippage('1000', 0.005)).toBe('995')
  })

  it('applies 1% slippage', () => {
    expect(applySlippage('10000', 0.01)).toBe('9900')
  })

  it('applies 0% slippage', () => {
    expect(applySlippage('1000', 0)).toBe('1000')
  })

  it('handles large amounts', () => {
    const result = applySlippage('1000000000000000000', 0.005)
    expect(BigInt(result)).toBe(995000000000000000n)
  })
})
