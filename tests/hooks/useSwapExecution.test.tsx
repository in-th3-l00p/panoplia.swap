import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useSwapExecution } from '../../src/hooks/swap/useSwapExecution'
import type { Route } from '@lifi/sdk'

vi.mock('@lifi/sdk', () => ({
  executeRoute: vi.fn(),
  updateRouteExecution: vi.fn(),
  resumeRoute: vi.fn(),
}))

const mockRoute: Route = {
  id: 'route-1',
  fromChainId: 1,
  toChainId: 137,
  fromAmount: '1000000000000000000',
  toAmount: '2000000000',
  fromAmountUSD: '2000',
  toAmountUSD: '2000',
  toAmountMin: '1990000000',
  fromToken: {} as any,
  toToken: {} as any,
  fromAddress: '0x123',
  toAddress: '0x456',
  steps: [
    {
      id: 'step-1',
      type: 'swap',
      action: {} as any,
      estimate: { executionDuration: 30 } as any,
      tool: 'uniswap',
      toolDetails: {} as any,
      execution: {
        process: [{ txHash: '0xtxhash', status: 'DONE' }],
      },
    } as any,
  ],
  tags: [],
  insurance: { state: 'NOT_INSURABLE', feeAmountUsd: '0' },
} as Route

describe('useSwapExecution', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.executeRoute).mockImplementation(async (route, options) => {
      // Simulate the update hook being called
      options?.updateRouteHook?.(mockRoute)
      return mockRoute
    })
    vi.mocked(sdk.resumeRoute).mockResolvedValue(mockRoute)
  })

  it('starts in idle state', () => {
    const { result } = renderHook(() => useSwapExecution())

    expect(result.current.status).toBe('idle')
    expect(result.current.route).toBeUndefined()
    expect(result.current.error).toBeUndefined()
    expect(result.current.txHash).toBeUndefined()
  })

  it('executes a route and transitions to completed', async () => {
    const onSuccess = vi.fn()
    const { result } = renderHook(() =>
      useSwapExecution({ onSuccess }),
    )

    await act(async () => {
      await result.current.execute(mockRoute)
    })

    expect(result.current.status).toBe('completed')
    expect(result.current.route).toEqual(mockRoute)
    expect(onSuccess).toHaveBeenCalledWith(mockRoute)
  })

  it('handles execution error', async () => {
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.executeRoute).mockRejectedValue(new Error('Tx failed'))

    const onError = vi.fn()
    const { result } = renderHook(() =>
      useSwapExecution({ onError }),
    )

    await act(async () => {
      await result.current.execute(mockRoute)
    })

    expect(result.current.status).toBe('failed')
    expect(result.current.error?.message).toBe('Tx failed')
    expect(onError).toHaveBeenCalled()
  })

  it('can stop execution', async () => {
    const sdk = await import('@lifi/sdk')
    // Make executeRoute hang to simulate in-progress
    vi.mocked(sdk.executeRoute).mockImplementation(
      () => new Promise(() => {}), // never resolves
    )

    const { result } = renderHook(() => useSwapExecution())

    // Start execution (won't complete)
    act(() => {
      result.current.execute(mockRoute)
    })

    // Stop it
    act(() => {
      result.current.stop()
    })

    expect(result.current.status).toBe('stopped')
    expect(sdk.updateRouteExecution).toHaveBeenCalledWith(mockRoute, {
      executeInBackground: true,
    })
  })

  it('can reset to idle', async () => {
    const sdk = await import('@lifi/sdk')
    vi.mocked(sdk.executeRoute).mockResolvedValue(mockRoute)

    const { result } = renderHook(() => useSwapExecution())

    await act(async () => {
      await result.current.execute(mockRoute)
    })

    expect(result.current.status).toBe('completed')

    act(() => {
      result.current.reset()
    })

    expect(result.current.status).toBe('idle')
    expect(result.current.route).toBeUndefined()
  })

  it('can resume a route', async () => {
    const { result } = renderHook(() => useSwapExecution())

    await act(async () => {
      await result.current.resume(mockRoute)
    })

    expect(result.current.status).toBe('completed')
  })
})
