import type { AktenStoreState } from '../akten/types'
import type { QuantitySnapshot } from '../quantityExtract'
import type { OpenMeasure, SiteComplianceResult } from './types'

const DEMO_PROPERTY_ID = 'oknal-demo'
const DEMO_PROPERTY_NAME = 'Oknal Handels GmbH — Fertigungshalle (Demo)'

/**
 * Mock von Flutter `AIAssistantService.analyzeSiteCompliance`.
 * Keine echten Kundendaten — Oknal-/Demo-Zahlen; optional Mengen-Snapshot.
 */
export async function analyzeSiteCompliance(
  propertyId: string = DEMO_PROPERTY_ID,
  _conceptPdfPath?: string,
  quantities?: QuantitySnapshot | null,
): Promise<SiteComplianceResult> {
  await delay(450)

  // Flutter-Defaults (required 15 / detected 12 / ventilation 4.5)
  let requiredExtinguishers = 15
  let detectedExtinguishers = 12
  let recommendedVentilationArea = 4.5
  const missingElements = [
    '3× Feuerlöscher PG6 in Halle B (Demo)',
    'Wartungsnachweis RWA fehlt',
  ]

  if (quantities?.extinguisherByArea) {
    const a = quantities.extinguisherByArea
    if (typeof a.halleDevices === 'number' && a.halleDevices > 0) {
      requiredExtinguishers = a.halleDevices
      // Demo-Ist: leicht unter Soll (wie Flutter-Snippet)
      detectedExtinguishers = Math.max(0, requiredExtinguishers - 3)
    }
  } else if (quantities?.extinguisherEstimateCount) {
    requiredExtinguishers = quantities.extinguisherEstimateCount
    detectedExtinguishers = Math.max(0, requiredExtinguishers - 3)
  }

  // Zuluft aus Konzept-Mengen, falls vorhanden (Tore × Fläche-Hinweis)
  const zuluft = quantities?.required?.find((i) => i.id === 'req-zuluft')
  if (zuluft?.numeric && zuluft.numeric > 0) {
    // Demo: empfohlene freie Öffnungsfläche (nicht Flutter-Dunkel-UI-Wert überschreiben, wenn Snapshot da)
    recommendedVentilationArea = Number((zuluft.numeric * 1.5).toFixed(1))
  }

  const gap = requiredExtinguishers - detectedExtinguishers
  const openCount = missingElements.length + (gap > 0 ? 1 : 0)
  let securityStatus: SiteComplianceResult['securityStatus'] = 'konform'
  let securityStatusLabel = 'Konform — keine offenen Punkte'
  if (openCount >= 3 || gap >= 5) {
    securityStatus = 'kritisch'
    securityStatusLabel = `Kritisch — ${openCount} offene Punkte`
  } else if (openCount > 0 || gap > 0) {
    securityStatus = 'teilweise'
    securityStatusLabel = `Teilweise konform — ${Math.max(openCount, gap)} offene Punkte`
  }

  return {
    propertyId: propertyId || DEMO_PROPERTY_ID,
    propertyName: DEMO_PROPERTY_NAME,
    requiredExtinguishers,
    detectedExtinguishers,
    missingElements,
    recommendedVentilationArea,
    securityStatus,
    securityStatusLabel,
    analyzedAt: new Date().toLocaleString('de-DE'),
  }
}

/** Offene Maßnahmen: Compliance-Lücken + Akten-Protokoll-Mängel */
export function buildOpenMeasures(
  compliance: SiteComplianceResult,
  akten: AktenStoreState,
): OpenMeasure[] {
  const fromCompliance: OpenMeasure[] = [
    {
      id: 'cmp-feuerloescher',
      title: 'Feuerlöscher nachrüsten',
      location: 'Halle B, Säule 4',
      deadlineLabel: 'Frist: 14 Tage',
      overdue: false,
      source: 'compliance',
    },
    {
      id: 'cmp-rwa',
      title: 'RWA-Prüfung nachholen',
      location: 'Hauptportal',
      deadlineLabel: 'Frist: Überfällig',
      overdue: true,
      source: 'compliance',
    },
  ]

  // Fehlende Elemente als zusätzliche Maßnahmen, ohne Duplikate der Titel oben
  for (const [i, el] of compliance.missingElements.entries()) {
    if (/Feuerlöscher/i.test(el) || /RWA/i.test(el)) continue
    fromCompliance.push({
      id: `cmp-miss-${i}`,
      title: el,
      location: 'Objekt (Demo)',
      deadlineLabel: 'Frist: 30 Tage',
      overdue: false,
      source: 'compliance',
    })
  }

  const fromProtokoll: OpenMeasure[] = []
  for (const p of akten.protokolle) {
    for (const m of p.maengel) {
      if (m.status === 'erledigt') continue
      fromProtokoll.push({
        id: `prot-${m.id}`,
        title: m.title,
        location: p.objectName || 'Akte',
        deadlineLabel: m.status === 'in_arbeit' ? 'Frist: in Arbeit' : 'Frist: offen',
        overdue: m.status === 'offen' && m.severity === 'kritisch',
        source: 'protokoll',
      })
    }
  }

  return [...fromCompliance, ...fromProtokoll]
}

export const CLIENT_PORTAL_DEMO = {
  propertyId: DEMO_PROPERTY_ID,
  propertyName: DEMO_PROPERTY_NAME,
}

function delay(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })
}
