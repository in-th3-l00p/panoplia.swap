import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useZapExecution } from '../../src/hooks/zap/useZapExecution'
import type { Route } from '@lifi/sdk'

vi.mock('@lifi/sdk', () => ({
  executeRoute: vi.fn(),
  updateRouteExecution: vi.fn(),
}))

const mockRoute: Route = {
  id: 'zap-route-1',
  fromChainId: 1,
  toChainId: 1,
  fromAmount: '1000000000000000000',
  toAmount: '500000000000000000',
  fromAmountUSD: '2000',
  toAmountUSD: '1000',
  toAmountMin: '490000000000000000',
  fromToken: {} as any,
  toToken: {} as any,
  fromAddress: '0x123',
  toAddress: '0x456',
  steps: [
    {
      id: 'step-1',
      type: 'swap',
      action: {} as any,
      estimate: { executionDuration: 15 } as any,
      tool: 'uniswap',
      toolDetails: {} as any,
      execution: {
        process: [{ txHash: '0xzaphash', status: 'DONE' }],
      },
    } as any,
  ],
  tags: [],
  insurance: { state: 'NOT_INSURABLE', feeAmountUsd: '0' },
} as Route

describe('useZapExecution', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.executeRoute).mockImplementation(async (route, options) => {
      options?.updateRouteHook?.(mockRoute)
      return mockRoute
    })
  })

  it('starts in idle state', () => {
    const { result } = renderHook(() => useZapExecution())
    expect(result.current.status).toBe('idle')
  })

  it('executes a zap and completes', async () => {
    const onSuccess = vi.fn()
    const { result } = renderHook(() =>
      useZapExecution({ onSuccess }),
    )

    await act(async () => {
      await result.current.execute(mockRoute)
    })

    expect(result.current.status).toBe('completed')
    expect(onSuccess).toHaveBeenCalledWith(mockRoute)
  })

  it('handles zap error', async () => {
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.executeRoute).mockRejectedValue(new Error('Zap failed'))

    const onError = vi.fn()
    const { result } = renderHook(() =>
      useZapExecution({ onError }),
    )

    await act(async () => {
      await result.current.execute(mockRoute)
    })

    expect(result.current.status).toBe('failed')
    expect(result.current.error?.message).toBe('Zap failed')
    expect(onError).toHaveBeenCalled()
  })

  it('can reset', async () => {
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.executeRoute).mockResolvedValue(mockRoute)

    const { result } = renderHook(() => useZapExecution())

    await act(async () => {
      await result.current.execute(mockRoute)
    })

    act(() => {
      result.current.reset()
    })

    expect(result.current.status).toBe('idle')
  })
})
