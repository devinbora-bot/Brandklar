import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { KNOWLEDGE_META } from '../knowledge'
import {
  getMergedRules,
  hydrateFeedFromStorage,
  knowledgeStatusLine,
  loadFeedState,
  refreshKnowledgeFeed,
  type FeedRefreshState,
} from '../knowledge/feed'

const TOPIC_LABEL: Record<string, string> = {
  feuerloescher: 'Feuerlöscher',
  kennzeichnung: 'Kennzeichnung',
  fluchtweg: 'Fluchtwege',
  rwa: 'RWA',
  brandschutztuer: 'Brandschutztüren',
  zugang: 'Zugang / Feuerwehr',
  begehung: 'Begehung',
  allgemein: 'Allgemein',
}

export function WissenPage() {
  const [feedState, setFeedState] = useState<FeedRefreshState>(() => loadFeedState())
  const [rules, setRules] = useState(() => {
    hydrateFeedFromStorage()
    return getMergedRules()
  })
  const [busy, setBusy] = useState(false)
  const topics = [...new Set(rules.map((r) => r.topic))]

  useEffect(() => {
    hydrateFeedFromStorage()
    setRules(getMergedRules())
    setFeedState(loadFeedState())
  }, [])

  async function onRefresh() {
    setBusy(true)
    const { state, rules: merged } = await refreshKnowledgeFeed()
    setFeedState(state)
    setRules(merged)
    setBusy(false)
  }

  return (
    <Shell step="home">
      <h1 className="section-title">Brandschutz-Wissen</h1>
      <p className="section-lead">
        Lokale Regeln im Repo plus nachladbarer öffentlicher Orientierungs-Feed (Kurzregeln —
        keine Norm-Volltexte).
      </p>

      <p className="demo-note">{KNOWLEDGE_META.disclaimer}</p>

      <section className="feed-panel" aria-label="Normen-Feed">
        <div className="akten-panel__head">
          <h2>Normen / Feed aktualisieren</h2>
          <button
            type="button"
            className="btn btn--primary btn--small"
            disabled={busy}
            onClick={() => void onRefresh()}
          >
            {busy ? 'Lädt…' : 'Feed aktualisieren'}
          </button>
        </div>
        <p className="qty-summary">{knowledgeStatusLine()}</p>
        {feedState.status === 'ok' ? (
          <div className="feed-loaded">
            <p>
              <strong>Zuletzt geladen:</strong> {feedState.loadedAt}
            </p>
            <p>
              <strong>Feed-ID:</strong> {feedState.feedId}
            </p>
            <p>
              <strong>Feed-Stand:</strong> {feedState.feedUpdatedAt}
            </p>
            <p>
              <strong>Quellen:</strong> {feedState.sourceLabels.join(' · ') || '—'}
            </p>
            <p>
              <strong>Feed-Regeln:</strong> {feedState.ruleCount}
            </p>
            <p className="demo-note">{feedState.message}</p>
          </div>
        ) : (
          <p className="demo-note">
            {feedState.message ||
              'Noch kein Feed geladen. „Feed aktualisieren“ lädt public/knowledge/feed.json.'}
          </p>
        )}
        {feedState.status === 'error' ? (
          <p className="form-error">Feed-Fehler: {feedState.message}</p>
        ) : null}
      </section>

      <p className="qty-summary">
        Anzeige: {rules.length} Einträge (Basis + Feed) · Sprache{' '}
        {KNOWLEDGE_META.language.toUpperCase()}
      </p>

      {topics.map((topic) => (
        <section key={topic} className="qty-block" style={{ marginTop: 16 }}>
          <h2 className="subhead">{TOPIC_LABEL[topic] ?? topic}</h2>
          <ul className="qty-list">
            {rules
              .filter((r) => r.topic === topic)
              .map((r) => (
                <li key={r.id}>
                  <div className="qty-list__main">
                    <strong>{r.title}</strong>
                    <span
                      className={`qty-badge qty-badge--${r.kind === 'checkliste' ? 'dokumenttext' : r.kind === 'hinweis' ? 'heuristik' : 'ocr'}`}
                    >
                      {r.tags.includes('feed') ? 'feed' : r.kind}
                    </span>
                  </div>
                  <p className="qty-list__detail">{r.rule}</p>
                  <div className="qty-list__meta">
                    <span>Bezug: {r.refs.join(', ')}</span>
                  </div>
                  <p className="qty-list__detail">
                    <strong>Typische Maßnahme:</strong> {r.typicalMeasure}
                  </p>
                </li>
              ))}
          </ul>
        </section>
      ))}

      <div className="actions">
        <Link to="/chat" className="btn btn--primary">
          KI-Chat
        </Link>
        <Link to="/" className="btn btn--ghost">
          Zurück zur App
        </Link>
      </div>
    </Shell>
  )
}
