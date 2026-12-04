# Brandklar

Web-Prototyp für brandschutzbezogene Video-Analyse (Mock-KI). Alles auf Deutsch.

## Starten

```bash
npm install
npm run dev
```

Öffne die angezeigte lokale URL (meist `http://127.0.0.1:5173`).

## Flows

1. Prüfung starten
2. Brandschutzkonzept hinterlegen (Paste oder Textdatei)
3. Bereich/Halle: Gebäudeplan (Bild/PDF) + Video verknüpfen (z. B. „Halle 1 Plan“ ↔ „Halle 1 Video“)
4. Prüfvignetten: Fotos für Feuerlöscher, RWA, Wandhydranten, Brandschutztüren (Demo-Datumerkennung)
5. Analyse (simuliert gegen Konzept + Demo-Normen)
6. Report: **Alles erfüllt** oder **Mängelbericht** mit konkreten Maßnahmen

## Hinweis

Die Auswertung ist bewusst **simuliert** und kann später durch echte KI ersetzt werden.
