import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { adviseFromText, type ChatMessage } from '../chat/advise'
import { Shell } from '../components/Shell'
import { knowledgeStatusLine } from '../knowledge/feed'

function uid() {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export function ChatPage() {
  const [input, setInput] = useState('Büro 255 m², 3 Notausgänge')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      at: new Date().toISOString(),
      text: 'Beschreibe den Raum (z. B. Fläche, Nutzung, Notausgänge). Optional: Flur-Video anhängen — ich nenne grob, was du brauchst (Löscher/LE, Wege, Schilder) und mögliche Mängel. Ohne Pläne und ohne Konzept nur Orientierung.',
    },
  ])
  const [videoName, setVideoName] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const videoNameRef = useRef<string | null>(null)

  function attachVideo(file: File | null | undefined) {
    const name = file?.name ?? null
    videoNameRef.current = name
    setVideoName(name)
  }

  function send() {
    const text = input.trim()
    const attached = videoNameRef.current ?? videoName
    if (!text && !attached) return
    setBusy(true)
    const askText =
      text ||
      (attached ? `Flur-Video prüfen (${attached})` : '')
    const userText = attached
      ? `${askText}\n(Video: ${attached})`
      : askText
    const userMsg: ChatMessage = {
      id: uid(),
      role: 'user',
      at: new Date().toISOString(),
      text: userText,
    }
    const reply: ChatMessage = {
      id: uid(),
      role: 'assistant',
      at: new Date().toISOString(),
      text: adviseFromText(askText, {
        videoFileName: attached,
        visibleExtinguishers: attached ? 1 : null,
      }),
    }
    setMessages((m) => [...m, userMsg, reply])
    setInput('')
    setBusy(false)
  }

  return (
    <Shell step="home">
      <h1 className="section-title">KI-Chat</h1>
      <p className="section-lead">
        Ohne Pläne: Raum beschreiben, optional Video — kurze Orientierung zu Bedarf und Mängeln.
      </p>
      <p className="demo-note">{knowledgeStatusLine()}</p>

      <div className="chat-thread" aria-live="polite">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`chat-bubble chat-bubble--${m.role === 'user' ? 'user' : 'bot'}`}
          >
            <span className="chat-bubble__role">
              {m.role === 'user' ? 'Du' : 'Brandklar'}
            </span>
            <pre className="chat-bubble__text">{m.text}</pre>
          </div>
        ))}
      </div>

      <div className="chat-compose">
        <label className="field" htmlFor="chat-input">
          Beschreibung
          <textarea
            id="chat-input"
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="z. B. Büro 255 m², 3 Notausgänge"
          />
        </label>
        <div className="chat-compose__row">
          <label className="btn btn--ghost btn--small chat-attach">
            {videoName ? `Video: ${videoName}` : 'Flur-Video (optional)'}
            <input
              ref={fileRef}
              type="file"
              accept="video/*,image/*"
              hidden
              onChange={(e) => {
                attachVideo(e.target.files?.[0])
                // allow re-selecting same file
                e.target.value = ''
              }}
            />
          </label>
          {videoName ? (
            <button
              type="button"
              className="btn btn--ghost btn--small"
              onClick={() => attachVideo(null)}
            >
              Video entfernen
            </button>
          ) : null}
          <span className="chat-attach-status" aria-live="polite">
            {videoName ? `Angehängt: ${videoName}` : 'Kein Video'}
          </span>
          <button
            type="button"
            className="btn btn--primary"
            disabled={busy}
            onClick={send}
          >
            Fragen
          </button>
        </div>
      </div>

      <div className="actions">
        <Link to="/" className="btn btn--ghost">
          Zurück
        </Link>
        <Link to="/wissen" className="btn btn--ghost">
          Wissen / Normen-Feed
        </Link>
      </div>
    </Shell>
  )
}
