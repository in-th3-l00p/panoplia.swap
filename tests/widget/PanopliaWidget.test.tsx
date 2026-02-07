import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { PanopliaSwapProvider } from '../../src/provider/PanopliaSwapProvider'
import { PanopliaWidget } from '../../src/widget/PanopliaWidget'

// Mock the LiFi widget to capture props
const mockLiFiWidget = vi.fn(() => <div data-testid="lifi-widget" />)

vi.mock('@lifi/sdk', () => ({
  createConfig: vi.fn(),
  EVM: vi.fn(() => ({})),
}))

vi.mock('@lifi/widget', () => ({
  LiFiWidget: (props: any) => mockLiFiWidget(props),
}))

function createWrapper() {
  const queryClient = new QueryClient()
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <PanopliaSwapProvider
          integrator="test-app"
          wagmiConfig={{ getClient: vi.fn() } as any}
          fee={0.03}
        >
          {children}
        </PanopliaSwapProvider>
      </QueryClientProvider>
    )
  }
}

describe('PanopliaWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders LiFiWidget with integrator from context', () => {
    const Wrapper = createWrapper()
    render(
      <Wrapper>
        <PanopliaWidget />
      </Wrapper>,
    )

    expect(mockLiFiWidget).toHaveBeenCalledWith(
      expect.objectContaining({
        integrator: 'test-app',
        config: expect.objectContaining({
          integrator: 'test-app',
          fee: 0.03,
        }),
      }),
    )
  })

  it('passes fromChain/toChain through to config', () => {
    const Wrapper = createWrapper()
    render(
      <Wrapper>
        <PanopliaWidget fromChain={1} toChain={137} />
      </Wrapper>,
    )

    expect(mockLiFiWidget).toHaveBeenCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({
          fromChain: 1,
          toChain: 137,
        }),
      }),
    )
  })

  it('applies variant and appearance', () => {
    const Wrapper = createWrapper()
    render(
      <Wrapper>
        <PanopliaWidget variant="wide" appearance="dark" />
      </Wrapper>,
    )

    expect(mockLiFiWidget).toHaveBeenCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({
          variant: 'wide',
          appearance: 'dark',
        }),
      }),
    )
  })

  it('merges config overrides', () => {
    const Wrapper = createWrapper()
    render(
      <Wrapper>
        <PanopliaWidget config={{ slippage: 0.01 }} />
      </Wrapper>,
    )

    expect(mockLiFiWidget).toHaveBeenCalledWith(
      expect.objectContaining({
        config: expect.objectContaining({
          slippage: 0.01,
        }),
      }),
    )
  })
})
