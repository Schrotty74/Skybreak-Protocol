# Nächste Schritte – Skybreak Protocol

**Stand:** 28. November 2026

**Ausgangsstand:** Final `1.1.0`

Diese Datei enthält ausschließlich bestätigte, noch offene Punkte. Erledigte oder durch spätere Änderungen ungültige Punkte werden entfernt; bei jeder relevanten Änderung muss sie zusammen mit `PROJECT_CONTEXT.md`, `CHAT_TEMPLATE.md` und `PORTFOLIO_UPDATE.md` geprüft werden.

## Priorität 1 – Spielablauf auf echten Geräten abnehmen

Die Build-Prüfungen für Final `1.1.0` sind erfolgreich, aber noch kein vollständiger, manueller Browser-Durchlauf für diesen veröffentlichten Stand dokumentiert. Mit ausdrücklicher Browser-Erlaubnis prüfen:

- alle drei Schwierigkeitsstufen in mehreren Leveln: Gegner-/Bosszahlen, Boss-Fallverhalten, gestaffelte Schüsse, Schilde, Truhen, Wände und Doppelstege;
- Phasenblöcke und bewegliche Stege über den vollständigen 15-Etagen-Aufstieg auf Lesbarkeit, Verteilung und faire Erreichbarkeit;
- Hoch und Ultra mit eingeschalteter 3D-Grafik auf Mobilgeräten prüfen, einschließlich des Wechsels zurück zu 2D;
- die von Stegen abgehenden Fallobjekte auf Timing und darauf, dass keine zusätzlichen Gefahren am oberen Bildschirmrand entstehen;
- schnelle aufeinanderfolgende Levelwechsel, Neustart, Pause/Fortsetzen, Musik aus/ein und Rückkehr zum Startmenü: nie mehr als ein hörbarer Musiktrack;
- kompakte mobile Startansicht, einklappbare Optionen, Profil-Reset und die lokale Cheat-Sequenz.

## Priorität 2 – Dokumentation vor der nächsten Beta

Vor der nächsten echten Beta den tatsächlichen Code erneut mit README, Handbüchern, Datenschutzberichten und Release-Notizen abgleichen. Insbesondere die aktuelle Liste der Local-Storage-Werte in `src/storage.ts` gegen `DATENSCHUTZ.md` und `PRIVACY.md` prüfen.

## Keine weiteren festgelegten Spielaufgaben

Neue Features, Balancing-Änderungen oder Veröffentlichungen werden erst nach ausdrücklichem Auftrag ergänzt.
