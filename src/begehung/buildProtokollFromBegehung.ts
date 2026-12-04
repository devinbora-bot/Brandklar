/**
 * Begehungsfunde (Video/Sprache/Normen) → Begehungsprotokoll + GBU.
 * Demo-Platzhalter, keine echten Kundendaten.
 */
import type { BegehungsprotokollDemo, ProtokollMangelRow } from '../demoProtokoll'
import { DEMO_BEGEHUNGSPROTOKOLL } from '../demoProtokoll'
import type { GefaehrdungsbeurteilungDemo, GbuRow } from '../demoGefaehrdung'
import { MOCK_NORMEN_CHECK, MOCK_SPEECH_FINDINGS } from './speechVideoMock'

const ISO = '/Brandklar/iso-schilder'

/** Mängelzeilen aus Demo-Begehungsauswertung (gesprochen + KI + Normen). */
export function maengelFromBegehung(): ProtokollMangelRow[] {
  return [
    {
      id: 'bm-na5',
      feststellung:
        'Notausgang 5 ohne Rettungszeichen über der Tür. Angesagt im Video; bestätigt durch Normen-Check (Schilder über Notausgängen).',
      ort: 'Halle EG · Notausgang 5 (Ost)',
      norm: 'ASR A1.3 · DIN EN ISO 7010 E002',
      bewertung: 'Mangel',
      massnahme:
        'ISO-E002-Schild nachrüsten, Sichtachse freimachen, Nachfoto dokumentieren.',
      verantwortlich: 'Objektverantwortung / Facility',
      fotoLabel: 'Frame · NA 5',
      fotoSrc: `${ISO}/notausgang-e002.png`,
    },
    {
      id: 'bm-fl-masch3',
      feststellung:
        'Feuerlöscher an Maschine 3 im Rundgang nicht angefahren („übersehen“). Standort unklar — Erreichbarkeit ASR A2.2 nicht belegt.',
      ort: 'Halle EG · Zone Maschine 3',
      norm: 'ASR A2.2',
      bewertung: 'Hinweis',
      massnahme:
        'Standort nachfahren, Zugang freimachen, Kennzeichnung prüfen; ggf. Gerät nachinstallieren.',
      verantwortlich: 'Brandschutzbeauftragte/r',
      fotoLabel: 'Soll · F001',
      fotoSrc: `${ISO}/feuerloescher-f001.png`,
    },
    {
      id: 'bm-schild-alt',
      feststellung:
        'Schilder überwiegend neu; ein Feuerlöscher-Schild alt/abgenutzt (KI ohne Ansage).',
      ort: 'Halle EG · Südwand',
      norm: 'ASR A1.3 · DIN EN ISO 7010 F001',
      bewertung: 'Hinweis',
      massnahme: 'Altes Schild durch einheitliches ISO-7010-Piktogramm ersetzen.',
      verantwortlich: 'Facility',
      fotoLabel: 'Schild alt',
      fotoSrc: `${ISO}/feuerloescher-f001.png`,
    },
    {
      id: 'bm-prueffrist',
      feststellung:
        'Feuerlöscher mit fälliger/überfälliger Plakette — aus Bild erkannt, ohne Ansage.',
      ort: 'Halle EG · Wand Feuerlöscher Wasser',
      norm: 'DIN 14406 · ASR A2.2',
      bewertung: 'Hinweis',
      massnahme: 'Prüfung durch Fachfirma veranlassen, neue Plakette anbringen.',
      verantwortlich: 'Objektverantwortung',
      fotoLabel: 'Plakette',
      fotoSrc: `${ISO}/feuerloescher-fahrbar-f009.png`,
    },
    {
      id: 'bm-bst',
      feststellung:
        'Brandschutztor Ost im Plan vorgesehen, im Video nicht angefahren (vergessen).',
      ort: 'Halle EG · Brandschutztor Ost',
      norm: 'Objektkonzept · DIN EN 1634',
      bewertung: 'Mangel',
      massnahme: 'Tor nachfahren, Selbstschließung und Kennzeichnung prüfen, Nachweis ablegen.',
      verantwortlich: 'Geschäftsführung',
      fotoLabel: 'Soll · Tor',
      fotoSrc: `${ISO}/brandschutztuer.png`,
    },
  ]
}

export function buildProtokollFromBegehung(): BegehungsprotokollDemo {
  const maengel = maengelFromBegehung()
  const spoken = MOCK_SPEECH_FINDINGS.filter((f) => f.origin === 'gesprochen').length
  const ki = MOCK_SPEECH_FINDINGS.filter((f) => f.origin === 'ki').length
  const normsMangel = MOCK_NORMEN_CHECK.filter((n) => n.status === 'mangel').length

  return {
    ...DEMO_BEGEHUNGSPROTOKOLL,
    titel: 'Brandschutz — aus Begehung (Video + Sprache)',
    datum: '04.12.2026',
    anschreiben: {
      anrede: 'Sehr geehrte Damen und Herren,',
      text:
        'anbei das Begehungsprotokoll aus dem Probelauf (Video gesehen + Sprache gehört). ' +
        `Auswertung: ${spoken} gesprochene Funde, ${ki} KI-Zusatzfunde, ${normsMangel} Normen-Mangel. ` +
        'Demo-Daten Oknal — keine Kundendaten aus der PDF-Vorlage.',
    },
    checkpoints: [
      {
        id: 'cp-video',
        title: 'Begehungsvideo ausgewertet (Bild + Sprache)',
        status: 'erfuellt',
        note: 'Klartext: Video gesehen + Sprache gehört (Probelauf)',
      },
      {
        id: 'cp-asr',
        title: 'ASR A2.2 Löscherzahl / LE',
        status: 'erfuellt',
        note: 'Keine neuen Löscher nötig (Soll/Ist)',
      },
      {
        id: 'cp-na-schild',
        title: 'Rettungszeichen über Notausgängen',
        status: 'mangel',
        note: 'NA 5 ohne Schild',
      },
      {
        id: 'cp-prueffrist',
        title: 'Prüffristen Feuerlöscher',
        status: 'mangel',
        note: 'Mindestens eine Plakette fällig',
      },
      {
        id: 'cp-bst',
        title: 'Brandschutztor Ost im Rundgang',
        status: 'mangel',
        note: 'Im Video nicht angefahren',
      },
      {
        id: 'cp-rwa',
        title: 'RWA Bedienstelle zugänglich',
        status: 'erfuellt',
        note: 'DIN 18232 — ohne Ansage ok',
      },
      {
        id: 'cp-wissen',
        title: 'Normen-Check gegen Wissensbasis',
        status: 'erfuellt',
        note: 'ASR A2.2 · ISO 7010 · DIN 18232 hinterlegt',
      },
    ],
    maengel,
    naechstePruefungen: [
      { label: 'RWA', nextAt: '06.26' },
      { label: 'Feuerlöscher (fällige Plakette)', nextAt: 'sofort' },
      { label: 'Brandschutztor Ost', nextAt: 'ungeprüft' },
      { label: 'Notausgang 5 Schild', nextAt: 'sofort' },
      { label: 'Maschine 3 Löscher', nextAt: 'nachfahren' },
    ],
    abschluss:
      'Aus Video, Sprache und Normen-Check abgeleitete Feststellungen. Weitere Mängel waren im Probelauf nicht ersichtlich.',
  }
}

export function buildGbuFromProtokoll(
  protokoll: BegehungsprotokollDemo = buildProtokollFromBegehung(),
): GefaehrdungsbeurteilungDemo {
  const rows: GbuRow[] = protokoll.maengel.map((m) => {
    const prio =
      m.bewertung === 'Mangel' ? 'hoch' : m.bewertung === 'Hinweis' ? 'mittel' : 'niedrig'
    const frist =
      prio === 'hoch' ? '14 Tage' : prio === 'mittel' ? '30 Tage' : '90 Tage'
    return {
      id: `gbu-${m.id}`,
      gefaehrdung: gefaehrdungFromMangel(m),
      betroffene: 'Beschäftigte · Besucher · Einsatzkräfte',
      massnahme: m.massnahme,
      prioritaet: prio,
      frist,
      bezugMangelId: m.id,
      ort: m.ort ?? protokoll.objekt.bereich,
      norm: m.norm,
    }
  })

  return {
    titel: 'Gefährdungsbeurteilung Brandschutz (Demo)',
    datum: protokoll.datum,
    objekt: protokoll.objekt,
    quelle: 'Abgeleitet aus Begehungsprotokoll (Video + Sprache + Normen-Check)',
    disclaimer:
      'Demo — keine Rechtsberatung. Maßnahmen und Fristen sind Orientierungen; maßgeblich bleiben Objektkonzept und Fachkraft vor Ort.',
    rows,
    zusammenfassung:
      `${rows.filter((r) => r.prioritaet === 'hoch').length} hohe, ` +
      `${rows.filter((r) => r.prioritaet === 'mittel').length} mittlere Prioritäten aus ${rows.length} Mängeln.`,
  }
}

function gefaehrdungFromMangel(m: ProtokollMangelRow): string {
  if (/Notausgang|Rettungszeichen|E002/i.test(m.feststellung + (m.norm ?? ''))) {
    return 'Orientierungsverlust im Brandfall — Fluchtweg nicht eindeutig erkennbar.'
  }
  if (/Löscher|Feuerlöscher|Plakette|ASR A2\.2/i.test(m.feststellung + (m.norm ?? ''))) {
    return 'Verzögerte Erstbrandbekämpfung — Gerät fehlt, unauffindbar oder nicht prüffähig.'
  }
  if (/Brandschutztor|Brandschutztür/i.test(m.feststellung)) {
    return 'Brandausbreitung zwischen Abschnitten — Abschluss ungesichert / ungeprüft.'
  }
  if (/Schild/i.test(m.feststellung)) {
    return 'Fehlende oder uneinheitliche Kennzeichnung — Verzögerung bei Orientierung und Zugriff.'
  }
  return 'Abweichung vom Brandschutzsoll — erhöhtes Restrisiko im Ereignisfall.'
}
