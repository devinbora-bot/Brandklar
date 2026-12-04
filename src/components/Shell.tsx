import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

const STEPS = ['home', 'konzept', 'bereich', 'vignetten', 'analyse', 'report'] as const

type ShellStep = (typeof STEPS)[number] | 'portal' | 'scan'

type ShellProps = {
  step?: ShellStep
  children: ReactNode
  showBrand?: boolean
}

export function Shell({ step = 'home', children, showBrand = true }: ShellProps) {
  const flowStep = step === 'portal' || step === 'scan' ? 'home' : step
  const idx = STEPS.indexOf(flowStep)

  return (
    <div className="app-shell">
      <header className="topbar">
        {showBrand ? (
          <Link to="/" className="brand-mark" aria-label="Brandklar Start">
            <span className="brand-mark__glyph" aria-hidden />
            Brandklar
          </Link>
        ) : (
          <span />
        )}
        <nav className="topbar__right" aria-label="Hauptnavigation">
          <Link
            to="/begehung"
            className={
              step === 'scan' ? 'topbar__nav topbar__nav--primary topbar__nav--active' : 'topbar__nav topbar__nav--primary'
            }
          >
            3D-Begehung
          </Link>
          <Link
            to="/kundenportal"
            className={step === 'portal' ? 'topbar__nav topbar__nav--active' : 'topbar__nav'}
          >
            Kundenportal
          </Link>
          <Link
            to="/protokoll"
            className={step === 'report' ? 'topbar__nav topbar__nav--active' : 'topbar__nav'}
          >
            Protokoll
          </Link>
          <Link to="/" className={step === 'home' ? 'topbar__nav topbar__nav--active' : 'topbar__nav'}>
            Akten
          </Link>
          {step !== 'home' && step !== 'portal' && step !== 'scan' && (
            <div className="step-pills" aria-hidden>
              {STEPS.slice(1).map((s, i) => {
                const activeIdx = idx - 1
                return (
                  <span
                    key={s}
                    className={
                      i < activeIdx ? 'is-done' : i === activeIdx ? 'is-active' : undefined
                    }
                  />
                )
              })}
            </div>
          )}
        </nav>
      </header>
      <main className="page">{children}</main>
    </div>
  )
}
