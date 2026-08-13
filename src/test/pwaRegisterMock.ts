import { useState } from 'react'
import { vi } from 'vitest'

let offlineReady = false
let needRefresh = false

export const updateServiceWorkerMock = vi.fn(async () => undefined)

export function setPwaRegistrationState(state: {
  offlineReady?: boolean
  needRefresh?: boolean
}) {
  offlineReady = state.offlineReady ?? false
  needRefresh = state.needRefresh ?? false
  updateServiceWorkerMock.mockClear()
}

export function useRegisterSW() {
  return {
    offlineReady: useState(offlineReady),
    needRefresh: useState(needRefresh),
    updateServiceWorker: updateServiceWorkerMock,
  }
}
