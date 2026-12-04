import { Link } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { KNOWLEDGE_META, listKnowledgeForUi } from '../knowledge'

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
  const { rules } = listKnowledgeForUi()
  const topics = [...new Set(rules.map((r) => r.topic))]

  return (
    <Shell step="home">
      <h1 className="section-title">Brandschutz-Wissen</h1>
      <p className="section-lead">
        Eingebettete Regeln und Checklisten für die Demo-Analyse — im Stil einer Begehung, erweiterbar
        im Repo unter <code>src/knowledge/</code>.
      </p>

      <p className="demo-note">{KNOWLEDGE_META.disclaimer}</p>

      <p className="qty-summary">
        Version {KNOWLEDGE_META.version} · {rules.length} Einträge · Sprache{' '}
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
                    <span className={`qty-badge qty-badge--${r.kind === 'checkliste' ? 'dokumenttext' : r.kind === 'hinweis' ? 'heuristik' : 'ocr'}`}>
                      {r.kind}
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
        <Link to="/" className="btn btn--primary">
          Zurück zur App
        </Link>
      </div>
    </Shell>
  )
}
