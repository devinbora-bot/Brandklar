import { useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEMO_PINS, PIN_KIND_META, type BegehungPin } from '../begehung/pins'
import { Shell } from '../components/Shell'

function statusLabel(s: BegehungPin['status']) {
  if (s === 'ok') return 'In Ordnung'
  if (s === 'faellig') return 'Prüfung fällig'
  return 'Überfällig'
}

export function BegehungPage() {
  const navigate = useNavigate()
  const [selectedId, setSelectedId] = useState(DEMO_PINS[0]?.id ?? null)
  const selected = useMemo(
    () => DEMO_PINS.find((p) => p.id === selectedId) ?? null,
    [selectedId],
  )

  return (
    <Shell step="scan">
      <div className="scan-toolbar">
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>
            3D-Begehung
          </h1>
          <p className="section-lead" style={{ margin: 0 }}>
            Demo-Scan Halle EG (Oknal) · Pins = KI-erkannte Bauteile
          </p>
        </div>
        <div className="scan-toolbar__actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/protokoll')}>
            Protokoll
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/kundenportal')}>
            Portal
          </button>
        </div>
      </div>

      <div className="scan-layout">
        <section className="scan-viewport" aria-label="3D-Scan Viewport">
          <div className="scan-viewport__chrome">
            <span>Brandklar Scan</span>
            <span className="scan-viewport__live">LIVE DEMO</span>
          </div>

          <div className="scan-stage">
            <div className="scan-world" aria-hidden>
              <div className="scan-world__floor" />
              <div className="scan-world__wall scan-world__wall--back" />
              <div className="scan-world__wall scan-world__wall--left" />
              <div className="scan-world__wall scan-world__wall--right" />
              <div className="scan-world__ceiling" />
              <div className="scan-world__box scan-world__box--a" />
              <div className="scan-world__box scan-world__box--b" />
            </div>

            {DEMO_PINS.map((pin) => {
              const meta = PIN_KIND_META[pin.kind]
              const active = pin.id === selectedId
              return (
                <button
                  key={pin.id}
                  type="button"
                  className={active ? 'scan-pin is-active' : 'scan-pin'}
                  style={
                    {
                      left: `${pin.x}%`,
                      top: `${pin.y}%`,
                      '--pin': meta.color,
                      '--pin-accent': meta.accent,
                      zIndex: 10 + pin.z + (active ? 20 : 0),
                    } as CSSProperties
                  }
                  onClick={() => setSelectedId(pin.id)}
                  aria-pressed={active}
                  aria-label={`${pin.label} auswählen`}
                >
                  <span className="scan-pin__dot">
                    <span className="scan-pin__code">{meta.short}</span>
                  </span>
                  <span className="scan-pin__label">{pin.label}</span>
                </button>
              )
            })}

            <div className="scan-tools" aria-hidden>
              <span />
              <span />
              <span />
            </div>
          </div>

          <ul className="scan-legend" aria-label="Bauteil-Typen">
            {DEMO_PINS.map((pin) => (
              <li key={`leg-${pin.id}`}>
                <i style={{ background: PIN_KIND_META[pin.kind].color }} />
                {pin.label}
              </li>
            ))}
          </ul>
        </section>

        <aside className="scan-side" aria-label="Detail und OCR">
          {selected ? (
            <>
              <section className="scan-panel">
                <h2>Information</h2>
                <p className="scan-panel__title">{selected.label}</p>
                <dl className="scan-panel__dl">
                  <div>
                    <dt>Typ</dt>
                    <dd>{selected.label}</dd>
                  </div>
                  <div>
                    <dt>Ort</dt>
                    <dd>{selected.location}</dd>
                  </div>
                  <div>
                    <dt>Wartung</dt>
                    <dd>
                      Letzte: {selected.maintenanceLast}
                      <br />
                      Nächste: {selected.maintenanceNext}
                    </dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>
                      <span
                        className={
                          selected.status === 'ok'
                            ? 'badge badge--ok'
                            : selected.status === 'faellig'
                              ? 'badge badge--hinweis'
                              : 'badge badge--kritisch'
                        }
                      >
                        {statusLabel(selected.status)}
                      </span>
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="scan-panel scan-panel--ocr">
                <h2>OCR Scanner</h2>
                <p className="scan-panel__hint">{selected.ocrCropLabel}</p>
                <div className="scan-ocr" role="img" aria-label="OCR-Demo Plakette">
                  <div className="scan-ocr__plate">
                    <span className="scan-ocr__brand">BRANDKLAR · DEMO</span>
                    <span className="scan-ocr__box">{selected.ocrText}</span>
                  </div>
                </div>
                <p className="demo-note" style={{ marginBottom: 0 }}>
                  Demo-OCR — kein Live-Kamerastream.
                </p>
              </section>
            </>
          ) : (
            <section className="scan-panel">
              <h2>Information</h2>
              <p className="section-lead">Pin antippen, um Details zu sehen.</p>
            </section>
          )}
        </aside>
      </div>
    </Shell>
  )
}
