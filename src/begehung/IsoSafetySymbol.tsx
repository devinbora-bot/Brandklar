import type { PlanSymbolKind } from './plan2dMock'

type IsoSafetySymbolProps = {
  symbol: PlanSymbolKind
  size?: number
  className?: string
}

/** Echte Schilder-/Produkt-Assets (Store → public). */
export const ISO_SIGN_ASSETS: Partial<Record<PlanSymbolKind, string>> = {
  feuerloescher: '/Brandklar/iso-schilder/feuerloescher-f001.png',
  feuerloescher_fahrbar: '/Brandklar/iso-schilder/feuerloescher-fahrbar-f009.png',
  rwa_geraet: '/Brandklar/iso-schilder/rwa-rauchabzugsgeraet.png',
  rwa_notausloeser: '/Brandklar/iso-schilder/rwa-notausloesestation.jpg',
  notausgang: '/Brandklar/iso-schilder/notausgang-e002.png',
  brandschutztuer: '/Brandklar/iso-schilder/brandschutztuer.png',
}

/** DIN EN ISO 7010 / ASR A1.3 — echte Schilder-Bilder aus dem Store. */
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

  return (
    <span
      className={className}
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        width: size,
        height: size,
        background: '#C8102E',
        color: '#fff',
        fontSize: Math.max(9, size * 0.22),
        fontWeight: 700,
      }}
      aria-label={isoSignLabel(symbol)}
    >
      ?
    </span>
  )
}

export function isoSignLabel(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'Feuerlöscher'
  if (symbol === 'feuerloescher_fahrbar') return 'Fahrbarer Feuerlöscher'
  if (symbol === 'rwa_geraet') return 'RWA-Rauchabzugsgerät'
  if (symbol === 'rwa_notausloeser') return 'RWA-Notauslöser'
  if (symbol === 'notausgang') return 'Notausgang'
  return 'Brandschutztor'
}

export function isoCodeHint(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'DIN EN ISO 7010 F001 · marahrens SKN255.02.202'
  if (symbol === 'feuerloescher_fahrbar') return 'DIN EN ISO 7010 F009'
  if (symbol === 'rwa_geraet') return 'Rauch- und Wärmeabzugseinrichtung · Dreifke'
  if (symbol === 'rwa_notausloeser') return 'RWA-Notauslösestation · Schnürle'
  if (symbol === 'notausgang') return 'DIN EN ISO 7010 E002'
  return 'Brandschutztür / -tor'
}
