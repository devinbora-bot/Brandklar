import type { KnowledgeBundleMeta, KnowledgeRule } from './types'

export const KNOWLEDGE_META: KnowledgeBundleMeta = {
  version: '1.0.0',
  language: 'de',
  disclaimer:
    'Eingebettetes Regelwissen und Checklisten für die Demo-Analyse. Keine amtlichen Gesetzestexte, keine Rechtsberatung. Bezüge (z. B. ASR A2.2) sind Orientierungen — maßgeblich bleiben Objektkonzept, lokale Vorgaben und Fachkraft vor Ort.',
}

/** Erweiterbare Wissensbasis — lokal im Repo, DE, Begehungsstil. */
export const BRANDSCHUTZ_REGELN: KnowledgeRule[] = [
  // —— Feuerlöscher / ASR A2.2 ——
  {
    id: 'fl-laufweg-20m',
    topic: 'feuerloescher',
    kind: 'regelwissen',
    title: 'Maximaler Laufweg zum Feuerlöscher',
    rule: 'Von jeder Stelle des Arbeitsbereichs soll der nächste geeignete Feuerlöscher nach einem kurzen Laufweg erreichbar sein (Orientierung ASR A2.2: typisch max. 20 m). Verteilte Aufstellung, nicht nur „irgendwo am Eingang“.',
    refs: ['ASR A2.2', 'DIN EN 3'],
    typicalMeasure:
      'Zusätzliche Feuerlöscher so nachinstallieren, dass die Laufwegregel eingehalten wird; Aufstellplan dokumentieren.',
    tags: ['laufweg', 'feuerlöscher', 'asr', 'erreichbarkeit', '20 m'],
  },
  {
    id: 'fl-le-bedarf',
    topic: 'feuerloescher',
    kind: 'regelwissen',
    title: 'Löschmitteleinheiten nach Brandgefährdung',
    rule: 'Das Konzept gibt den LE-Bedarf (Löschmitteleinheiten) vor — nicht die Stückzahl. Stückzahl = Bedarf_LE ÷ LE_pro_Gerät (z. B. Jockel S6 Green 2.0 = 10 LE/Gerät). LE und Stück nicht vermischen.',
    refs: ['ASR A2.2', 'Objekt-Brandschutzkonzept'],
    typicalMeasure:
      'LE-Soll aus Konzept prüfen; Gerätezahl mit der realen LE/Gerät (Default 10) rechnen und nachrüsten.',
    tags: ['le', 'löschmitteleinheit', 'feuerlöscher', 'bedarf'],
  },
  {
    id: 'fl-zugang-frei',
    topic: 'feuerloescher',
    kind: 'regelwissen',
    title: 'Feuerlöscher nicht zustellen',
    rule: 'Löscher müssen jederzeit greifbar sein: kein Material, keine Paletten, keine Möbel davor. Sichtbar und möglichst in Fluchtrichtung / an bekannten Punkten.',
    refs: ['ASR A2.2', 'Begehungspraxis'],
    typicalMeasure:
      'Freiraum um den Löscher herstellen (Orientierung ≥ 1 m), Kennzeichnung prüfen, Foto zur Dokumentation.',
    tags: ['zugestellt', 'zugang', 'feuerlöscher', 'frei'],
  },
  {
    id: 'fl-kennzeichnung',
    topic: 'feuerloescher',
    kind: 'regelwissen',
    title: 'Standortkennzeichnung Löscher',
    rule: 'Aufstellorte deutlich und dauerhaft kennzeichnen (Sicherheitskennzeichnung). Verdeckte oder fehlende Schilder sind ein typischer Begehungsmangel.',
    refs: ['ASR A1.3', 'DIN ISO 7010', 'ASR A2.2'],
    typicalMeasure: 'Passende ISO-7010-Schilder nachrüsten und Sichtachsen freimachen.',
    tags: ['schild', 'kennzeichnung', 'feuerlöscher', 'piktogramm'],
  },
  {
    id: 'fl-pruefung',
    topic: 'feuerloescher',
    kind: 'checkliste',
    title: 'Prüfplakette / Wartung',
    rule: 'Bei der Begehung Plakette und äußerlichen Zustand prüfen: überfällig, unleserlich oder beschädigt → Mangel. Intervall richtet sich nach Vorgaben/Hersteller/Fachfirma.',
    refs: ['DIN 14406', 'Begehungspraxis'],
    typicalMeasure: 'Sofort Prüfung durch zugelassene Fachfirma veranlassen und neue Plakette anbringen.',
    tags: ['plakette', 'prüfung', 'wartung', 'überfällig'],
  },

  // —— Kennzeichnung ——
  {
    id: 'kz-einheitlich',
    topic: 'kennzeichnung',
    kind: 'regelwissen',
    title: 'Einheitliche Sicherheitskennzeichnung',
    rule: 'Fluchtweg- und Brandschutzpiktogramme sollten im Objekt einheitlich sein (ISO-7010-Stil). Mischungen aus alten Textschildern und neuen Piktogrammen verwirren im Ernstfall.',
    refs: ['ASR A1.3', 'DIN ISO 7010'],
    typicalMeasure: 'Alte abweichende Schilder entfernen und durch einheitliche Piktogramme ersetzen.',
    tags: ['schilder gemischt', 'kennzeichnung', 'fluchtweg', 'iso 7010'],
  },
  {
    id: 'kz-sichtbar',
    topic: 'kennzeichnung',
    kind: 'checkliste',
    title: 'Schilder sichtbar und beleuchtet',
    rule: 'Rettungszeichen müssen auf dem Fluchtweg erkennbar sein — nicht verdeckt, nicht zugestellt, bei Bedarf nachleuchtend/beleuchtet je nach Konzept.',
    refs: ['ASR A1.3', 'Objektkonzept'],
    typicalMeasure: 'Sichtbehinderung entfernen; Beleuchtung/Nachleuchtwirkung prüfen.',
    tags: ['sichtbar', 'fluchtwegschild', 'beleuchtung'],
  },

  // —— Fluchtwege ——
  {
    id: 'fw-freihaltung',
    topic: 'fluchtweg',
    kind: 'regelwissen',
    title: 'Fluchtwege freihalten',
    rule: 'Flucht- und Rettungswege sowie Notausgänge dauerhaft freihhalten. Abstellen von Material auf der Aufstell-/Laufwegfläche ist ein klassischer kritischer Mangel.',
    refs: ['ASR A2.3', 'Bauordnung (landesspezifisch)', 'Objektkonzept'],
    typicalMeasure: 'Sofort räumen, Markierung prüfen, Verursacher einweisen.',
    tags: ['fluchtweg', 'blockiert', 'notausgang', 'freihaltung'],
  },
  {
    id: 'fw-breite',
    topic: 'fluchtweg',
    kind: 'regelwissen',
    title: 'Nutzbare Fluchtwegbreite',
    rule: 'Die nutzbare Breite richtet sich nach Konzept und Personenzahl. Einengungen durch Regale, Maschinen oder temporäre Lagerung sind zu vermeiden.',
    refs: ['ASR A2.3', 'Objektkonzept'],
    typicalMeasure: 'Breite wiederherstellen und dauerhafte Markierung/Sperrung der Störflächen.',
    tags: ['breite', 'fluchtweg', 'eingeengt'],
  },
  {
    id: 'fw-tuer-aufschlag',
    topic: 'fluchtweg',
    kind: 'checkliste',
    title: 'Notausgangstüren',
    rule: 'Türen im Verlauf von Fluchtwegen müssen in Fluchtrichtung nutzbar und ohne Spezialkenntnisse zu öffnen sein (Konzept beachten). Keine zusätzlichen Riegel, die im Ernstfall behindern.',
    refs: ['ASR A2.3', 'Objektkonzept'],
    typicalMeasure: 'Unzulässige Verriegelungen entfernen; Funktionstest dokumentieren.',
    tags: ['notausgang', 'tür', 'flucht'],
  },

  // —— RWA ——
  {
    id: 'rwa-soll-ist',
    topic: 'rwa',
    kind: 'regelwissen',
    title: 'RWA gemäß Konzept',
    rule: 'Anzahl, Lage und Auslösegruppen der Rauchableitung müssen dem Brandschutzkonzept und den RWA-Gruppenplänen entsprechen. Weniger Geräte/Gruppen oder fehlende Abnahmen sind Abweichungen. Außentore sind keine RWA-Geräte, aber Zuluft für die raucharme Schicht.',
    refs: ['DIN 18232', 'MIndBauRL', 'Objektkonzept'],
    typicalMeasure:
      'Fehlende RWA/Auslösegruppen nach Konzept nachrüsten oder Konzept fortgeschrieben abstimmen; Abnahmen und Gruppenpläne vorlegen.',
    tags: ['rwa', 'rauchabzug', 'soll', 'ist', 'gruppenplan'],
  },
  {
    id: 'rwa-zugang-bedienung',
    topic: 'rwa',
    kind: 'checkliste',
    title: 'Bedienstellen und Freihaltung',
    rule: 'Handauslösung / Bedienstellen zugänglich halten; Oberlichter und Abzugswege nicht durch Lagerung behindern.',
    refs: ['DIN 18232', 'Begehungspraxis'],
    typicalMeasure: 'Zugang freimachen; Funktion und Kennzeichnung der Bedienstelle prüfen.',
    tags: ['rwa', 'bedienung', 'zugang', 'oberlicht'],
  },
  {
    id: 'rwa-zuluft-tor',
    topic: 'rwa',
    kind: 'regelwissen',
    title: 'Außentore = Zuluft für RWA',
    rule: 'Außentore dienen als Zuluftöffnungen für die natürliche Rauchableitung (raucharme Schicht im unteren Raumdrittel). Sie ersetzen keine RWA-Geräte. Bei bekannten Maßen die größten geeigneten Außentore wählen; geeignete Tore von außen kennzeichnen. Innentore trennen Brandabschnitte und zählen nicht als Zuluft.',
    refs: ['MIndBauRL', 'Objektkonzept', 'Fachpraxis'],
    typicalMeasure:
      'Geeignete Außentore als Zuluft festlegen, von außen kennzeichnen, Öffnung mit Feuerwehr abstimmen; Innentore separat prüfen.',
    tags: ['tor', 'zuluft', 'rwa', 'kennzeichnung', 'raucharm'],
  },
  {
    id: 'rwa-gruppenplan',
    topic: 'rwa',
    kind: 'checkliste',
    title: 'RWA-Gruppenpläne Soll/Ist',
    rule: 'Prüfen, ob RWA-Gruppenpläne bzw. Auslösegruppen-Darstellung im Konzept vorhanden sind und ob Ausführungspläne sowie Abnahme die Soll-Gruppen abbilden. Abweichungen (weniger Gruppen/Geräte) dokumentieren.',
    refs: ['Objektkonzept', 'DIN 18232'],
    typicalMeasure: 'Gruppenplan nachführen; fehlende Auslösegruppen/Geräte nachrüsten oder Konzept anpassen.',
    tags: ['rwa', 'gruppenplan', 'auslösegruppe', 'soll', 'ist'],
  },

  // —— Brandschutztüren ——
  {
    id: 'bst-selbstschliessend',
    topic: 'brandschutztuer',
    kind: 'regelwissen',
    title: 'Brandschutztüren selbstschließend',
    rule: 'Feuerschutzabschlüsse müssen selbstschließend sein. Feststellen nur mit zugelassenen Feststellanlagen. Keile, Seile, Möbel zum Offenhalten sind unzulässig.',
    refs: ['DIN EN 1634', 'Objektkonzept', 'Begehungspraxis'],
    typicalMeasure: 'Keile/Feststeller entfernen; Schließfunktion prüfen und dokumentieren.',
    tags: ['keil', 'selbstschließend', 'brandschutztür', 'feststeller'],
  },
  {
    id: 'bst-beschilderung',
    topic: 'brandschutztuer',
    kind: 'checkliste',
    title: 'Kennzeichnung Feuerschutzabschluss',
    rule: 'Türen/Tore mit Brandschutzfunktion erkennbar kennzeichnen; Beschläge und Dichtungen auf Beschädigung prüfen.',
    refs: ['Objektkonzept', 'Begehungspraxis'],
    typicalMeasure: 'Kennzeichnung nachrüsten; beschädigte Abschlüsse instand setzen.',
    tags: ['brandschutztür', 'kennzeichnung', 'dichtung'],
  },

  // —— Zugang Feuerwehr / Flächen ——
  {
    id: 'zug-aufstell',
    topic: 'zugang',
    kind: 'regelwissen',
    title: 'Aufstell- und Bewegungsflächen',
    rule: 'Flächen für die Feuerwehr und Angriffswege müssen freigehalten werden. Parken oder Lagern darauf ist ein typischer kritischer Fund.',
    refs: ['Muster-Richtlinie Flächen für die Feuerwehr', 'Objektkonzept'],
    typicalMeasure: 'Fläche sofort räumen und dauerhaft kennzeichnen/überwachen.',
    tags: ['aufstellfläche', 'feuerwehr', 'zugang', 'blockiert'],
  },

  // —— Begehungspraxis ——
  {
    id: 'beg-systematik',
    topic: 'begehung',
    kind: 'checkliste',
    title: 'Systematische Begehung',
    rule: 'Bereich für Bereich: Löscher → Schilder → Fluchtwege → Türen → RWA/Technik → besondere Risiken (Lagerhöhe, Heißarbeit). Jeden Mangel mit Ort, Bezug und Maßnahme notieren.',
    refs: ['Begehungspraxis', 'Brandschutzordnung'],
    typicalMeasure: 'Checkliste abarbeiten und Fotos zu jedem kritischen Punkt sichern.',
    tags: ['begehung', 'checkliste', 'dokumentation'],
  },
  {
    id: 'beg-konzept-abgleich',
    topic: 'begehung',
    kind: 'regelwissen',
    title: 'Ist gegen Konzept legen',
    rule: 'Was im genehmigten Brandschutzkonzept steht (Soll), mit Plan und vor Ort (Ist) vergleichen. Abweichungen sind meldepflichtig im Sinne der Dokumentation — nicht „weginterpretieren“.',
    refs: ['Objektkonzept', 'BauPrüfVO (Orientierung)'],
    typicalMeasure: 'Abweichungsliste führen; bei Bedarf Konzept fortschreiben oder Ist nachziehen.',
    tags: ['konzept', 'soll', 'ist', 'abweichung'],
  },
  {
    id: 'beg-evidenz',
    topic: 'begehung',
    kind: 'hinweis',
    title: 'Quellenkennzeichnung',
    rule: 'In Berichten klar trennen: Dokumenttext/OCR aus Unterlagen, Regelwissen (Orientierung), Heuristik der Demo-KI. Keine erfundenen Gesetzeszitate.',
    refs: ['Qualitätssicherung Demo'],
    typicalMeasure: 'Jedes Finding mit Evidenz-Badge und Norm-/Konzeptbezug versehen.',
    tags: ['evidenz', 'ocr', 'heuristik', 'regelwissen'],
  },
]

export function rulesByTopic(topic: KnowledgeRule['topic']): KnowledgeRule[] {
  return BRANDSCHUTZ_REGELN.filter((r) => r.topic === topic)
}

export function findRulesByTags(text: string): KnowledgeRule[] {
  const hay = text.toLowerCase()
  return BRANDSCHUTZ_REGELN.filter((r) =>
    r.tags.some((t) => hay.includes(t.toLowerCase())),
  )
}

export function getRule(id: string): KnowledgeRule | undefined {
  return BRANDSCHUTZ_REGELN.find((r) => r.id === id)
}
