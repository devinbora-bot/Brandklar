import { DEFAULT_LE_PER_DEVICE, devicesFromLe } from '../quantityExtract'
import { getMergedRules } from '../knowledge/feed'

export type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  text: string
  at: string
}

export type ParsedRoomAsk = {
  areaM2: number | null
  exits: number | null
  roomHint: string
  hasVideoHint: boolean
}

export function parseRoomAsk(text: string): ParsedRoomAsk {
  const area =
    text.match(/([\d.,]+)\s*m\s*[²2]/i) ||
    text.match(/([\d.,]+)\s*qm\b/i) ||
    text.match(/([\d.,]+)\s*Quadratmeter/i)
  const exits =
    text.match(/(\d+)\s*Notausg(?:ang|änge)/i) ||
    text.match(/(\d+)\s*Ausgänge/i) ||
    text.match(/(\d+)\s*Fluchttüren/i)
  const roomHint = /büro|buero|office/i.test(text)
    ? 'Büro'
    : /halle|lager|produktion/i.test(text)
      ? 'Halle/Lager'
      : /flur|gang/i.test(text)
        ? 'Flur'
        : 'Bereich'
  return {
    areaM2: area ? Number(area[1].replace(',', '.')) : null,
    exits: exits ? Number(exits[1]) : null,
    roomHint,
    hasVideoHint: /video|begehung|flur/i.test(text),
  }
}

/** Grobe LE-Orientierung ohne Konzept — klar als nicht amtlich kennzeichnen */
export function roughLeForArea(areaM2: number, roomHint: string): number {
  // Büro „normal“: Diskussionswert ~1 LE / 20 m²; Halle etwas dichter
  const per = /halle|lager/i.test(roomHint) ? 15 : 20
  return Math.max(6, Math.ceil(areaM2 / per))
}

export function adviseFromText(
  userText: string,
  opts?: { videoFileName?: string | null; visibleExtinguishers?: number | null },
): string {
  const parsed = parseRoomAsk(userText)
  const rules = getMergedRules()
  const lines: string[] = []
  lines.push('Kurzberatung (Orientierung, kein Ersatz für Konzept/Fachkraft):')
  lines.push('')

  if (parsed.areaM2 != null) {
    const le = roughLeForArea(parsed.areaM2, parsed.roomHint)
    const stueck = devicesFromLe(le, DEFAULT_LE_PER_DEVICE)
    lines.push(
      `· Fläche: ca. ${parsed.areaM2} m² (${parsed.roomHint}) → grobe LE-Orientierung ca. **${le} LE** (nicht amtlich).`,
    )
    lines.push(
      `· Stückzahl bei ${DEFAULT_LE_PER_DEVICE} LE/Gerät (z. B. S6 Green 2.0): ca. **${stueck} Feuerlöscher** (ceil(LE ÷ ${DEFAULT_LE_PER_DEVICE})).`,
    )
  } else {
    lines.push('· Keine Fläche erkannt — bitte z. B. „Büro 255 m²“ angeben.')
  }

  if (parsed.exits != null) {
    lines.push(
      `· ${parsed.exits} Notausgang/Notausgänge: freihhalten, Kennzeichnung einheitlich (ISO 7010), in Fluchtrichtung nutzbar.`,
    )
    if (parsed.exits < 2 && (parsed.areaM2 ?? 0) > 200) {
      lines.push(
        '· Hinweis: Bei größeren Flächen oft mehr als ein Ausgang nötig — Konzept/Bauordnung prüfen.',
      )
    }
  }

  lines.push(
    `· Laufweg: geeignete Löscher so verteilen, dass der Weg kurz bleibt (Orientierung oft max. ca. 20 m).`,
  )
  lines.push('· Schilder: Fluchtweg und Löscherstandorte einheitlich kennzeichnen.')

  const videoName = opts?.videoFileName
  if (videoName || parsed.hasVideoHint) {
    const visible = opts?.visibleExtinguishers ?? 1
    const label = videoName ?? 'erwähntes Video / Flur'
    lines.push('')
    lines.push(`Video „${label}“ (Demo-Heuristik):`)
    lines.push(`· Sichtbare Feuerlöscher grob: ${visible}.`)
    if (parsed.areaM2 != null) {
      const need = devicesFromLe(
        roughLeForArea(parsed.areaM2, parsed.roomHint),
        DEFAULT_LE_PER_DEVICE,
      )
      if (visible < need) {
        lines.push(
          `· Möglicher Mangel: zu wenige sichtbare Löscher (${visible} < ca. ${need} Stück aus LE-Orientierung).`,
        )
      }
    } else {
      lines.push(
        '· Möglicher Mangel (Demo): Flur prüfen auf zugestellte Löscher, blockierte Notausgänge, Mischschilder.',
      )
    }
    lines.push('· Flur-Video: auf zugestellte Löscher, blockierte Notausgänge und Mischschilder achten.')
  }

  const feedHints = rules
    .filter((r) => r.tags.includes('feed') || r.tags.includes('ohne konzept'))
    .slice(0, 3)
  if (feedHints.length) {
    lines.push('')
    lines.push('Passende Wissens-Hinweise:')
    for (const r of feedHints) {
      lines.push(`· ${r.title}: ${r.rule}`)
    }
  }

  lines.push('')
  lines.push(
    'Quellenhinweis: eingebettetes Regelwissen + optional nachgeladener öffentlicher Feed (Kurzregeln). Keine Norm-Volltexte.',
  )
  return lines.join('\n').replace(/\*\*/g, '')
}
