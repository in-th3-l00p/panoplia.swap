import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import React from 'react'
import { WidgetEventListener } from '../../src/widget/WidgetEventListener'

const mockOn = vi.fn()
const mockClear = vi.fn()

vi.mock('@lifi/widget', () => ({
  useWidgetEvents: () => ({
    on: mockOn,
    all: { clear: mockClear },
  }),
  WidgetEvent: {
    RouteExecutionStarted: 'routeExecutionStarted',
    RouteExecutionUpdated: 'routeExecutionUpdated',
    RouteExecutionCompleted: 'routeExecutionCompleted',
    RouteExecutionFailed: 'routeExecutionFailed',
  },
}))

describe('WidgetEventListener', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders nothing (is renderless)', () => {
    const { container } = render(
      <WidgetEventListener
        onRouteExecutionStarted={vi.fn()}
        onRouteExecutionCompleted={vi.fn()}
      />,
    )

    expect(container.innerHTML).toBe('')
  })

  it('subscribes to widget events on mount', () => {
    render(
      <WidgetEventListener
        onRouteExecutionStarted={vi.fn()}
        onRouteExecutionCompleted={vi.fn()}
      />,
    )

    expect(mockOn).toHaveBeenCalledWith(
      'routeExecutionStarted',
      expect.any(Function),
    )
    expect(mockOn).toHaveBeenCalledWith(
      'routeExecutionCompleted',
      expect.any(Function),
    )
    expect(mockOn).toHaveBeenCalledWith(
      'routeExecutionUpdated',
      expect.any(Function),
    )
    expect(mockOn).toHaveBeenCalledWith(
      'routeExecutionFailed',
      expect.any(Function),
    )
  })

  it('clears event listeners on unmount', () => {
    const { unmount } = render(<WidgetEventListener />)
    unmount()
    expect(mockClear).toHaveBeenCalled()
  })
})
