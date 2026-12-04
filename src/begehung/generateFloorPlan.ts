/** Einfacher Raum-Grundriss aus Länge × Breite (SVG als Data-URL). */

export type FloorPlanDims = {
  lengthM: number
  widthM: number
}

const DEFAULT_DIMS: FloorPlanDims = { lengthM: 9, widthM: 4 }

export function parsePlanDims(lengthRaw: string, widthRaw: string): FloorPlanDims | null {
  const lengthM = Number(String(lengthRaw).replace(',', '.'))
  const widthM = Number(String(widthRaw).replace(',', '.'))
  if (!Number.isFinite(lengthM) || !Number.isFinite(widthM)) return null
  if (lengthM < 1 || widthM < 1 || lengthM > 200 || widthM > 200) return null
  return { lengthM, widthM }
}

export function formatPlanFileName(dims: FloorPlanDims) {
  const l = trimNum(dims.lengthM)
  const w = trimNum(dims.widthM)
  return `grundriss-${l}x${w}m.svg`
}

function trimNum(n: number) {
  return String(Number(n.toFixed(2))).replace('.', ',')
}

/**
 * Rechteckraum mit Maßketten und Tür an der kurzen Seite.
 * Länge = lange Achse (x), Breite = kurze Achse (y).
 */
export function generateFloorPlanSvg(dims: FloorPlanDims = DEFAULT_DIMS): string {
  const { lengthM, widthM } = dims
  const pad = 72
  const scale = Math.min(520 / lengthM, 280 / widthM)
  const rw = lengthM * scale
  const rh = widthM * scale
  const ox = pad
  const oy = pad
  const svgW = Math.round(rw + pad * 2)
  const svgH = Math.round(rh + pad * 2 + 28)

  // Tür auf der kürzeren Außenkante: bei Länge≥Breite die Stirnseite (links)
  const doorOnShortEnd = lengthM >= widthM
  const doorW = Math.min(scale * 0.9, doorOnShortEnd ? rh * 0.45 : rw * 0.35)
  const wall = '#1a5fb4'
  const dim = '#3d6ea8'
  const fill = '#f4f8fc'
  const paper = '#ffffff'

  let door = ''
  if (doorOnShortEnd) {
    const dy = oy + (rh - doorW) / 2
    door = `
      <path d="M ${ox} ${dy} L ${ox} ${dy + doorW}" stroke="${paper}" stroke-width="6" />
      <path d="M ${ox} ${dy} A ${doorW} ${doorW} 0 0 1 ${ox + doorW} ${dy + doorW}"
            fill="none" stroke="${wall}" stroke-width="1.5" stroke-dasharray="4 3" />
      <line x1="${ox}" y1="${dy}" x2="${ox + doorW}" y2="${dy + doorW}" stroke="${wall}" stroke-width="1.25" />
      <text x="${ox + 10}" y="${dy - 8}" fill="${dim}" font-size="11" font-family="system-ui,sans-serif">Tür</text>
    `
  } else {
    const dx = ox + (rw - doorW) / 2
    door = `
      <path d="M ${dx} ${oy} L ${dx + doorW} ${oy}" stroke="${paper}" stroke-width="6" />
      <path d="M ${dx} ${oy} A ${doorW} ${doorW} 0 0 0 ${dx + doorW} ${oy + doorW}"
            fill="none" stroke="${wall}" stroke-width="1.5" stroke-dasharray="4 3" />
      <line x1="${dx}" y1="${oy}" x2="${dx + doorW}" y2="${oy + doorW}" stroke="${wall}" stroke-width="1.25" />
      <text x="${dx}" y="${oy - 10}" fill="${dim}" font-size="11" font-family="system-ui,sans-serif">Tür</text>
    `
  }

  const lengthLabel = `${trimNum(lengthM)} m`
  const widthLabel = `${trimNum(widthM)} m`

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Grundriss ${lengthLabel} × ${widthLabel}">
  <rect width="100%" height="100%" fill="${paper}"/>
  <rect x="${ox}" y="${oy}" width="${rw}" height="${rh}" fill="${fill}" stroke="${wall}" stroke-width="2.5"/>
  ${door}
  <!-- Maßkette Länge (unten) -->
  <line x1="${ox}" y1="${oy + rh + 28}" x2="${ox + rw}" y2="${oy + rh + 28}" stroke="${dim}" stroke-width="1.25"/>
  <line x1="${ox}" y1="${oy + rh + 22}" x2="${ox}" y2="${oy + rh + 34}" stroke="${dim}" stroke-width="1.25"/>
  <line x1="${ox + rw}" y1="${oy + rh + 22}" x2="${ox + rw}" y2="${oy + rh + 34}" stroke="${dim}" stroke-width="1.25"/>
  <text x="${ox + rw / 2}" y="${oy + rh + 48}" text-anchor="middle" fill="${dim}" font-size="13" font-family="system-ui,sans-serif" font-weight="600">${lengthLabel}</text>
  <!-- Maßkette Breite (rechts) -->
  <line x1="${ox + rw + 28}" y1="${oy}" x2="${ox + rw + 28}" y2="${oy + rh}" stroke="${dim}" stroke-width="1.25"/>
  <line x1="${ox + rw + 22}" y1="${oy}" x2="${ox + rw + 34}" y2="${oy}" stroke="${dim}" stroke-width="1.25"/>
  <line x1="${ox + rw + 22}" y1="${oy + rh}" x2="${ox + rw + 34}" y2="${oy + rh}" stroke="${dim}" stroke-width="1.25"/>
  <text x="${ox + rw + 44}" y="${oy + rh / 2}" fill="${dim}" font-size="13" font-family="system-ui,sans-serif" font-weight="600" transform="rotate(90 ${ox + rw + 44} ${oy + rh / 2})">${widthLabel}</text>
  <text x="${ox + 8}" y="${oy + 18}" fill="#0b3a6e" font-size="12" font-family="system-ui,sans-serif">Raum ${lengthLabel} × ${widthLabel}</text>
</svg>`
}

export function floorPlanSvgDataUrl(dims: FloorPlanDims = DEFAULT_DIMS): string {
  const svg = generateFloorPlanSvg(dims)
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export const DEFAULT_PLAN_DIMS = DEFAULT_DIMS
