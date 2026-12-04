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
        <div className="topbar__right">
          <Link
            to="/begehung"
            className={step === 'scan' ? 'topbar__akten topbar__akten--active' : 'topbar__akten'}
          >
            Scan
          </Link>
          <Link
            to="/kundenportal"
            className={step === 'portal' ? 'topbar__akten topbar__akten--active' : 'topbar__akten'}
          >
            Portal
          </Link>
          <Link
            to="/protokoll"
            className={step === 'report' ? 'topbar__akten topbar__akten--active' : 'topbar__akten'}
          >
            Protokoll
          </Link>
          {step !== 'home' ? (
            <Link to="/" className="topbar__akten">
              Akten
            </Link>
          ) : null}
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
        </div>
      </header>
      <main className="page">{children}</main>
    </div>
  )
}
