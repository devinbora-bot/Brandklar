import type { PlanSymbolKind } from './plan2dMock'

type IsoSafetySymbolProps = {
  symbol: PlanSymbolKind
  size?: number
  className?: string
}

/** Echte Schilder-/Produkt-Assets (Store → public). Weitere Typen folgen per Upload. */
export const ISO_SIGN_ASSETS: Partial<Record<PlanSymbolKind, string>> = {
  feuerloescher: '/Brandklar/iso-schilder/feuerloescher-f001.png',
  rwa_geraet: '/Brandklar/iso-schilder/rwa-rauchabzugsgeraet.png',
  rwa_notausloeser: '/Brandklar/iso-schilder/rwa-notausloesestation.jpg',
}

/**
 * DIN EN ISO 7010 / ASR A1.3 — echte Schilder-PNG wo vorhanden,
 * sonst Platzhalter-SVG bis Upload (E002/F010).
 */
export function IsoSafetySymbol({ symbol, size = 40, className }: IsoSafetySymbolProps) {
  const asset = ISO_SIGN_ASSETS[symbol]
  if (asset) {
    return (
      <img
        className={className}
        src={asset}
        width={size}
        height={size}
        alt={isoSignLabel(symbol)}
        title={`${isoCodeHint(symbol)} · ${isoSignLabel(symbol)}`}
        draggable={false}
      />
    )
  }

  if (symbol === 'notausgang') {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label="ISO 7010 E002 Notausgang"
      >
        <title>ISO 7010 E002 · Notausgang</title>
        <rect width="100" height="100" rx="4" fill="#007A33" />
        <path fill="#fff" d="M12 18h22v64H12V18zm5 5v54h12V23H17z" />
        <circle cx="48" cy="30" r="7" fill="#fff" />
        <path fill="#fff" d="M42 38h12l3 14 10 5-3 6-9-4-3 12h-8l3-14-8-6 3-13z" />
        <path fill="#fff" d="M58 68h22v7H70l10 9-6 5-16-15 6-6z" />
      </svg>
    )
  }

  // Brandschutztür — F010 Platzhalter bis Upload
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="ISO 7010 F010 Brandschutztür"
    >
      <title>ISO 7010 F010 · Brandschutztür geschlossen halten</title>
      <rect width="100" height="100" rx="4" fill="#C8102E" />
      <path
        fill="#fff"
        d="M28 16h36c3.3 0 6 2.7 6 6v56c0 3.3-2.7 6-6 6H28V16zm6 6v56h30c.6 0 1-.4 1-1V23c0-.6-.4-1-1-1H34z"
      />
      <circle cx="58" cy="50" r="4" fill="#fff" />
      <path fill="#fff" d="M22 78c4-8 8-6 10 0 3-7 8-5 10 1 2-6 7-5 9 0v6H22v-7z" />
    </svg>
  )
}

export function isoSignLabel(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'Feuerlöscher'
  if (symbol === 'rwa_geraet') return 'RWA-Rauchabzugsgerät'
  if (symbol === 'rwa_notausloeser') return 'RWA-Notauslöser'
  if (symbol === 'notausgang') return 'Notausgang'
  return 'Brandschutztür'
}

export function isoCodeHint(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'DIN EN ISO 7010 F001 · marahrens SKN255.02.202'
  if (symbol === 'rwa_geraet') return 'Rauch- und Wärmeabzugseinrichtung · Dreifke'
  if (symbol === 'rwa_notausloeser') return 'RWA-Notauslösestation · Schnürle'
  if (symbol === 'notausgang') return 'DIN EN ISO 7010 E002'
  return 'DIN EN ISO 7010 F010'
}
