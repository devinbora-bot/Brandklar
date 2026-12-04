import type { PlanSymbolKind } from './plan2dMock'

type IsoSafetySymbolProps = {
  symbol: PlanSymbolKind
  size?: number
  className?: string
}

/** ISO 7010 / ASR-ähnliche EU-Normsymbole (stilisiert, Demo). */
export function IsoSafetySymbol({ symbol, size = 40, className }: IsoSafetySymbolProps) {
  if (symbol === 'feuerloescher') {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 48 48"
        role="img"
        aria-label="ISO 7010 F001 Feuerlöscher"
      >
        <title>F001 Feuerlöscher</title>
        <rect width="48" height="48" rx="2" fill="#c8102e" />
        {/* Feuerlöscher weiß */}
        <path
          fill="#fff"
          d="M18 14h8v2.2h-1.2V18h3.4c1.4 0 2.4.9 2.4 2.1V38c0 1.2-1 2.2-2.2 2.2H19.8C18.6 40.2 17.6 39.2 17.6 38V20.1c0-1.2 1-2.1 2.4-2.1H22V16.2h-4V14zm6.2 4.1h-4.6c-.5 0-.9.3-.9.7V37c0 .4.4.7.9.7h8.8c.5 0 .9-.3.9-.7V18.8c0-.4-.4-.7-.9-.7h-4.2zm-1.1 3.2c1.8 0 3.2 1.3 3.2 3v1.1h-1.5v-1.1c0-.9-.7-1.5-1.7-1.5s-1.7.6-1.7 1.5v8.4c0 .9.7 1.5 1.7 1.5s1.7-.6 1.7-1.5v-1.4h1.5v1.4c0 1.7-1.4 3-3.2 3s-3.2-1.3-3.2-3v-8.4c0-1.7 1.4-3 3.2-3z"
        />
        <path fill="#fff" d="M28.5 12.2l5.2-3.4.9 1.3-5.2 3.4-.9-1.3z" />
        <rect x="27.2" y="13.5" width="3.2" height="2.2" rx="0.6" fill="#fff" />
      </svg>
    )
  }

  if (symbol === 'notausgang') {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 48 48"
        role="img"
        aria-label="ISO 7010 Notausgang"
      >
        <title>E001 Notausgang</title>
        <rect width="48" height="48" rx="2" fill="#007a3d" />
        {/* Türöffnung */}
        <path fill="#fff" d="M8 10h14v28H8V10zm2.2 2.2v23.6h9.6V12.2H10.2z" />
        {/* Fluchtpfeil + Person stilisiert */}
        <circle cx="29.5" cy="15.5" r="3.2" fill="#fff" />
        <path
          fill="#fff"
          d="M27.2 19.2h4.6l1.4 6.2 4.2 2.1-.9 2.1-4.4-1.6-1.1 4.8h-2.4l1.2-5.4-2.8-2.2 1.2-5.9zm8.8 8.6l7.2 0v2.4l-4.2 0 3.4 3.4-1.7 1.7-3.4-3.4v4.2h-2.4v-7.2h1.1z"
        />
      </svg>
    )
  }

  if (symbol === 'rwa') {
    return (
      <svg
        className={className}
        width={size}
        height={size}
        viewBox="0 0 48 48"
        role="img"
        aria-label="RWA / Rauchabzug (ASR-ähnlich)"
      >
        <title>RWA Rauchabzug</title>
        <rect width="48" height="48" rx="2" fill="#c8102e" />
        {/* Dach / Öffnung */}
        <path fill="#fff" d="M8 28h32v3.2H8V28zm4-2.5L24 12l12 13.5H28V28h-8v-2.5H12z" />
        {/* Rauch-/Aufwärtspfeile */}
        <path
          fill="#fff"
          d="M17.5 36.5l2.3-4.4 2.3 4.4h-1.5v4.2h-1.6v-4.2h-1.5zm8.4 0l2.3-4.4 2.3 4.4h-1.5v4.2h-1.6v-4.2h-1.5z"
        />
      </svg>
    )
  }

  // Brandschutztür — Feuerschutz / Brandschutz (stilisiert F-Serie)
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="Brandschutztür"
    >
      <title>Brandschutztür</title>
      <rect width="48" height="48" rx="2" fill="#c8102e" />
      <path
        fill="#fff"
        d="M12 9h18c1.5 0 2.8 1.2 2.8 2.8v24.4c0 1.6-1.3 2.8-2.8 2.8H12V9zm2.4 2.4v25.2h15.6c.3 0 .4-.1.4-.4V11.8c0-.3-.1-.4-.4-.4H14.4zm16.2 12.2a1.8 1.8 0 110 3.6 1.8 1.8 0 010-3.6z"
      />
      <path fill="#fff" d="M34.5 14.5h4.2v19h-4.2v-2.2h2V16.7h-2v-2.2z" />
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
  if (symbol === 'feuerloescher') return 'ISO 7010 F001'
  if (symbol === 'notausgang') return 'ISO 7010 E001'
  if (symbol === 'rwa') return 'ASR / Brandschutzplan'
  return 'Brandschutzplan'
}
