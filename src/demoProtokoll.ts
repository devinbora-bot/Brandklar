/** Demo-Begehungsprotokoll — anonym, keine Brinkmann-Kundendaten. */

export type CheckpointStatus = 'erfuellt' | 'mangel'

export type ProtokollCheckpoint = {
  id: string
  title: string
  status: CheckpointStatus
  note?: string
}

export type ProtokollMangelRow = {
  id: string
  feststellung: string
  massnahme: string
  verantwortlich: string
  /** Platzhalter — keine echten Fotos aus der Vorlage */
  fotoLabel?: string | null
  /** Demo-Bild (ISO-Schild / Screenshot), keine Kundendaten */
  fotoSrc?: string | null
  /** Ort / Halle / Stelle zum Nachfahren */
  ort?: string
  /** Normbezug kurz */
  norm?: string
  /** Bewertung: Mangel / Hinweis / ok */
  bewertung?: 'Mangel' | 'Hinweis' | 'ok'
}

export type ProtokollPruefung = {
  label: string
  nextAt: string
}

export type BegehungsprotokollDemo = {
  firma: {
    name: string
    street: string
    zipCity: string
    email: string
    web: string
  }
  titel: string
  datum: string
  objekt: {
    name: string
    street: string
    zipCity: string
    bereich: string
  }
  teilnehmer: { name: string; rolle?: string }[]
  verteiler: { name: string; firma?: string }[]
  anschreiben: {
    anrede: string
    text: string
  }
  checkpoints: ProtokollCheckpoint[]
  maengel: ProtokollMangelRow[]
  naechstePruefungen: ProtokollPruefung[]
  abschluss: string
  unterschrift: {
    datum: string
    name: string
    rolle: string
  }
}

/** Struktur wie Vorlage; Inhalt = Oknal-/Demo-Akte, anonymisiert. */
export const DEMO_BEGEHUNGSPROTOKOLL: BegehungsprotokollDemo = {
  firma: {
    name: 'Brandklar Brandschutz GmbH',
    street: 'Musterweg 12',
    zipCity: '40210 Düsseldorf',
    email: 'protokoll@brandklar.demo',
    web: 'www.brandklar.demo',
  },
  titel: 'Brandschutz',
  datum: '04.12.2026',
  objekt: {
    name: 'Oknal Handels GmbH — Fertigungshalle (Demo)',
    street: 'Industriestraße 14',
    zipCity: '40210 Düsseldorf',
    bereich: 'Halle EG / Bürotrakt',
  },
  teilnehmer: [
    { name: 'M. Berger', rolle: 'Brandschutzbeauftragte/r' },
    { name: 'A. Keller', rolle: 'Objektverantwortung' },
  ],
  verteiler: [
    { name: 'Brandklar Team', firma: 'Brandklar Brandschutz GmbH' },
    { name: 'A. Keller', firma: 'Oknal Handels GmbH (Demo)' },
  ],
  anschreiben: {
    anrede: 'Sehr geehrte Damen und Herren,',
    text: 'anbei das Begehungsprotokoll vom 04.12.2026 mit der Bitte um Kenntnisnahme und weitere Veranlassungen. (Demo-Daten — keine Kundendaten aus der Vorlage.)',
  },
  checkpoints: [
    {
      id: 'cp-flucht',
      title: 'Fluchtwege freigehalten und gekennzeichnet',
      status: 'erfuellt',
      note: 'Kennzeichnung einheitlich sichtbar',
    },
    {
      id: 'cp-feuerloescher',
      title: 'Feuerlöscher zugänglich, Prüfvignette aktuell',
      status: 'erfuellt',
    },
    {
      id: 'cp-tore',
      title: 'Brandschutztore / -türen geprüft und selbstschließend',
      status: 'mangel',
      note: 'Mehrere Tore ohne aktuelle Prüfung',
    },
    {
      id: 'cp-laufkarten',
      title: 'Feuerwehrlaufkarten aktuell (2-Jahres-Rhythmus)',
      status: 'mangel',
      note: 'Erneuert, Nacharbeit offen',
    },
    {
      id: 'cp-fluchtplan',
      title: 'Flucht- und Rettungsplan aktuell inkl. Löscherstandorte',
      status: 'mangel',
    },
    {
      id: 'cp-ordnung',
      title: 'Brandschutzordnung vorhanden und bekannt',
      status: 'mangel',
    },
    {
      id: 'cp-elektro',
      title: 'Elektrische Anlagen: Wartungs- und Prüfnachweise',
      status: 'erfuellt',
      note: 'Nachweise nachgereicht (Demo)',
    },
    {
      id: 'cp-rwa',
      title: 'RWA bedienbar und freigehalten',
      status: 'erfuellt',
    },
  ],
  maengel: [
    {
      id: 'm1',
      feststellung:
        'Ungeprüfte Brandschutztore in mehreren Bereichen: Alte Brandschutztore ohne aktuellen Prüfnachweis.',
      massnahme:
        'Ungeprüfte Brandschutztüren erneuern bzw. prüfen lassen. Ohne Nachweis kann die Feuerversicherung im Schadenfall Leistungen ablehnen.',
      verantwortlich: 'Geschäftsführung',
      fotoLabel: 'Foto (Platzhalter)',
    },
    {
      id: 'm2',
      feststellung: 'Feuerwehrlaufkarten müssen alle 2 Jahre geprüft werden.',
      massnahme: 'Laufkarten wurden erneuert, müssen aber noch einmal überarbeitet werden.',
      verantwortlich: 'Geschäftsleitung — in Bearbeitung',
      fotoLabel: 'Foto (Platzhalter)',
    },
    {
      id: 'm3',
      feststellung:
        'Flucht- und Rettungsplan muss aktuell sein. Standorte der Feuerlöscher im Plan einzeichnen.',
      massnahme: 'Flucht- und Rettungsplan überarbeiten.',
      verantwortlich: 'Geschäftsführung',
      fotoLabel: null,
    },
    {
      id: 'm4',
      feststellung: 'Brandschutzordnung ist erforderlich.',
      massnahme: 'Prüfen, ob eine Brandschutzordnung vorhanden ist und ggf. erstellen lassen.',
      verantwortlich: 'Geschäftsführung',
      fotoLabel: null,
    },
  ],
  naechstePruefungen: [
    { label: 'RWA', nextAt: '06.26' },
    { label: 'Feuerlöscher', nextAt: '05.27' },
    { label: 'Brandschutztüren', nextAt: 'ungeprüft' },
    { label: 'Ladestation', nextAt: '01.27' },
    { label: 'Brandschutzhelfer', nextAt: '07.28' },
    { label: 'Ersthelfer', nextAt: '03.27' },
  ],
  abschluss: 'Es waren zum Zeitpunkt der Begehung keine weiteren Mängel ersichtlich.',
  unterschrift: {
    datum: '04.12.2026',
    name: 'M. Berger',
    rolle: 'Brandschutzbeauftragte/r',
  },
}
