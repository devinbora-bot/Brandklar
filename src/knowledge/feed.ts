import { BRANDSCHUTZ_REGELN, KNOWLEDGE_META } from './regeln'
import type { KnowledgeRule } from './types'

const FEED_URL = '/knowledge/feed.json'
const STORE_KEY = 'brandklar.knowledge.feed.v1'

export type FeedSource = {
  id: string
  label: string
  kind: string
  note?: string
}

export type KnowledgeFeedPayload = {
  feedId: string
  updatedAt: string
  language: string
  disclaimer: string
  sources: FeedSource[]
  rules: KnowledgeRule[]
}

export type FeedRefreshState = {
  loadedAt: string
  feedId: string
  feedUpdatedAt: string
  sourceLabels: string[]
  ruleCount: number
  status: 'idle' | 'ok' | 'error'
  message: string
}

function emptyState(): FeedRefreshState {
  return {
    loadedAt: '',
    feedId: '',
    feedUpdatedAt: '',
    sourceLabels: [],
    ruleCount: 0,
    status: 'idle',
    message: 'Noch kein Feed geladen — Basiswissen aus dem Repo.',
  }
}

export function loadFeedState(): FeedRefreshState {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (!raw) return emptyState()
    return { ...emptyState(), ...(JSON.parse(raw) as FeedRefreshState) }
  } catch {
    return emptyState()
  }
}

function saveFeedState(s: FeedRefreshState) {
  localStorage.setItem(STORE_KEY, JSON.stringify(s))
}

let cachedFeedRules: KnowledgeRule[] = []

export function getMergedRules(): KnowledgeRule[] {
  const byId = new Map<string, KnowledgeRule>()
  for (const r of BRANDSCHUTZ_REGELN) byId.set(r.id, r)
  for (const r of cachedFeedRules) byId.set(r.id, r)
  return [...byId.values()]
}

export function getCachedFeedRules(): KnowledgeRule[] {
  return cachedFeedRules
}

/** Feed aus public/knowledge/feed.json nachladen (Demo-Refresh). */
export async function refreshKnowledgeFeed(): Promise<{
  state: FeedRefreshState
  rules: KnowledgeRule[]
}> {
  try {
    const res = await fetch(`${FEED_URL}?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) throw new Error(`Feed HTTP ${res.status}`)
    const data = (await res.json()) as KnowledgeFeedPayload
    cachedFeedRules = Array.isArray(data.rules) ? data.rules : []
    const state: FeedRefreshState = {
      loadedAt: new Date().toISOString(),
      feedId: data.feedId,
      feedUpdatedAt: data.updatedAt,
      sourceLabels: (data.sources ?? []).map((s) => s.label),
      ruleCount: cachedFeedRules.length,
      status: 'ok',
      message: `Geladen: ${data.feedId} · ${cachedFeedRules.length} Feed-Regeln · Quellen: ${(data.sources ?? []).map((s) => s.label).join('; ')}`,
    }
    saveFeedState(state)
    // Feed-Regeln auch cachen
    localStorage.setItem(
      STORE_KEY + '.rules',
      JSON.stringify(cachedFeedRules),
    )
    return { state, rules: getMergedRules() }
  } catch (e) {
    const state: FeedRefreshState = {
      ...loadFeedState(),
      status: 'error',
      message: e instanceof Error ? e.message : 'Feed nicht ladbar',
    }
    saveFeedState(state)
    return { state, rules: getMergedRules() }
  }
}

/** Beim App-Start: zuletzt gespeicherte Feed-Regeln wiederherstellen */
export function hydrateFeedFromStorage() {
  try {
    const raw = localStorage.getItem(STORE_KEY + '.rules')
    if (raw) cachedFeedRules = JSON.parse(raw) as KnowledgeRule[]
  } catch {
    cachedFeedRules = []
  }
}

export function knowledgeStatusLine(): string {
  const s = loadFeedState()
  if (s.status === 'ok') {
    return `Basis ${KNOWLEDGE_META.version} + Feed ${s.feedId} (${s.ruleCount} Regeln, Stand Feed ${s.feedUpdatedAt})`
  }
  return `Basis ${KNOWLEDGE_META.version} · ${BRANDSCHUTZ_REGELN.length} lokale Regeln · Feed noch nicht aktualisiert`
}
