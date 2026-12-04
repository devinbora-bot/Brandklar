export type ActiveAkteSession = {
  customerId: string
  addressId: string
  terminId?: string
}

const KEY = 'brandklar.activeAkte'

export function setActiveAkte(s: ActiveAkteSession) {
  sessionStorage.setItem(KEY, JSON.stringify(s))
}

export function getActiveAkte(): ActiveAkteSession | null {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    return JSON.parse(raw) as ActiveAkteSession
  } catch {
    return null
  }
}

export function clearActiveAkte() {
  sessionStorage.removeItem(KEY)
}
