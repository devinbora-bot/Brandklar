import type { PlanSymbolKind } from './plan2dMock'

type IsoSafetySymbolProps = {
  symbol: PlanSymbolKind
  size?: number
  className?: string
}

/**
 * DIN EN ISO 7010 / ASR A1.3 Sicherheitszeichen (Piktogramme als SVG).
 * Formen: F001 Feuerlöscher, E002 Notausgang, F010 Brandschutztür zuhalten,
 * RWA als Brandschutz-Funktionszeichen mit Text „RWA“.
 */
export function IsoSafetySymbol({ symbol, size = 40, className }: IsoSafetySymbolProps) {
  if (symbol === 'feuerloescher') {
    // ISO 7010 F001 — rotes Quadrat, weißer Feuerlöscher
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 100 100"
        role="img"
        aria-label="ISO 7010 F001 Feuerlöscher"
      >
        <title>ISO 7010 F001 · Feuerlöscher</title>
        <rect width="100" height="100" rx="4" fill="#C8102E" />
        {/* Behälter */}
        <path
          fill="#fff"
          d="M38 30h20c4.4 0 8 3.6 8 8v42c0 4.4-3.6 8-8 8H38c-4.4 0-8-3.6-8-8V38c0-4.4 3.6-8 8-8z"
        />
        {/* Hals / Ventil */}
        <rect x="44" y="22" width="12" height="10" rx="1.5" fill="#fff" />
        <rect x="46" y="16" width="8" height="7" rx="1" fill="#fff" />
        {/* Griff */}
        <path
          fill="#fff"
          d="M42 18h16v4H54v3h-8v-3h-4V18zM54 14c0-3 2.2-5.5 5.5-5.5h3v4h-3c-.8 0-1.5.7-1.5 1.5V18H54v-4z"
        />
        {/* Schlauch */}
        <path
          fill="#fff"
          d="M58 26c10 0 16-6 18-12l5 2c-2.5 8-10 14-23 14v-4z"
        />
        {/* Düse */}
        <path fill="#fff" d="M74 12l10-6v5l-6 4-4-3z" />
      </svg>
    )
  }

  if (symbol === 'notausgang') {
    // ISO 7010 E002 — grünes Rechteck, weiße Figur + Tür + Pfeil rechts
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
        {/* Türrahmen links */}
        <path fill="#fff" d="M12 18h22v64H12V18zm5 5v54h12V23H17z" />
        {/* Läufer: Kopf */}
        <circle cx="48" cy="30" r="7" fill="#fff" />
        {/* Körper / Beine / Arme (klassische E002-Silhouette) */}
        <path
          fill="#fff"
          d="M42 38h12l3 14 10 5-3 6-9-4-3 12h-8l3-14-8-6 3-13z"
        />
        {/* Pfeil rechts */}
        <path fill="#fff" d="M58 68h22v7H70l10 9-6 5-16-15 6-6z" />
      </svg>
    )
  }

  if (symbol === 'brandschutztuer') {
    // ISO 7010 F010 — Brandschutztür geschlossen halten (rot/weiß)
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
        {/* Türblatt */}
        <path
          fill="#fff"
          d="M28 16h36c3.3 0 6 2.7 6 6v56c0 3.3-2.7 6-6 6H28V16zm6 6v56h30c.6 0 1-.4 1-1V23c0-.6-.4-1-1-1H34z"
        />
        {/* Drücker */}
        <circle cx="58" cy="50" r="4" fill="#fff" />
        {/* Flammen-Hinweis unten (F010-Charakteristik) */}
        <path
          fill="#fff"
          d="M22 78c4-8 8-6 10 0 3-7 8-5 10 1 2-6 7-5 9 0v6H22v-7z"
        />
      </svg>
    )
  }

  // RWA — kein eigenes ISO-7010-Rettungszeichen; übliches Brandschutz-
  // Funktionszeichen (rotes Quadrat) klar mit „RWA“ beschriftet (ASR/Feuerwehrplan).
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="RWA Rauch- und Wärmeabzug"
    >
      <title>RWA · Rauch- und Wärmeabzug (Brandschutz-Funktionszeichen)</title>
      <rect width="100" height="100" rx="4" fill="#C8102E" />
      <text
        x="50"
        y="58"
        textAnchor="middle"
        fill="#fff"
        fontFamily="Arial Black, Arial, Helvetica, sans-serif"
        fontSize="28"
        fontWeight="800"
        letterSpacing="1"
      >
        RWA
      </text>
    </svg>
  )
}

export function isoSignLabel(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'Feuerlöscher'
  if (symbol === 'rwa') return 'RWA'
  if (symbol === 'notausgang') return 'Notausgang'
  return 'Brandschutztür'
}

export function isoCodeHint(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'DIN EN ISO 7010 F001'
  if (symbol === 'notausgang') return 'DIN EN ISO 7010 E002'
  if (symbol === 'rwa') return 'Brandschutz-Funktionszeichen · RWA'
  return 'DIN EN ISO 7010 F010'
}
