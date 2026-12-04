import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

const STEPS = ['home', 'konzept', 'bereich', 'vignetten', 'analyse', 'report'] as const

type ShellProps = {
  step?: (typeof STEPS)[number]
  children: ReactNode
  showBrand?: boolean
}

export function Shell({ step = 'home', children, showBrand = true }: ShellProps) {
  const idx = STEPS.indexOf(step)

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
          {step !== 'home' && (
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
