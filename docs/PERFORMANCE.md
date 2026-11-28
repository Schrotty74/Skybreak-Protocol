# Prüfprotokoll für die Aktualisierung von Skybreak Protocol 1.0.1

## Optimierungen

- Der Spielcode verwendet Arbeitsarrays und abgeklungene Effektpartikel erneut. Plattform- und Gegnerkollisionen prüfen zuerst, ob die Höhe für einen Treffer infrage kommt.
- Ultra füllt wiederverwendbare Instanz- und Uniformpuffer. Der Wetter-Worker berechnet feste Regenparameter einmal und tauscht zwei Transferpuffer mit dem Renderer. Für das Showcase berechnet der Renderer nur die Instanzen, für die im GPU-Puffer Platz ist.

### Leistungsmessung

Verglichen wurden der lokale Build von `7eafc9b` und der optimierte Arbeitsstand. Die CPU-Messungen liefen unter Node.js 26.13.1 mit den jeweiligen Originalfunktionen und festen Eingaben. Nach drei Aufwärmläufen je Stand wechselte die Reihenfolge der Messungen. Die Tabelle zeigt den Median aus neun Läufen je Stand.

| CPU-Messung | Vorher | Nachher | Zeitersparnis |
| --- | ---: | ---: | ---: |
| Spielupdate in Level 9, Schwer, 16.000 Updates pro Lauf | 8,13 µs | 5,20 µs | 36 % |
| Instanzaufbereitung im Showcase, 34.000 Pufferplätze, 240 Frames pro Lauf | 1,64 ms | 0,81 ms | 51 % |
| Instanzaufbereitung mit Platz für 1.380 Szeneninstanzen, 240 Frames pro Lauf | 1,61 ms | 0,028 ms | 98 % |
| Regen-Worker, 6.500 Ticks pro Lauf bei wechselndem Leistungsdruck | 4,09 µs | 1,08 µs | 74 % |

Beim WebGPU-Renderer für die ganze Szene bleiben von 1.600 Pufferplätzen nach 220 Regeninstanzen noch 1.380 frei. Der bisherige Code berechnete auch Showcase-Instanzen, die den GPU-Puffer nie erreichten. Der Worker-Benchmark misst ausschließlich die CPU-Arbeit im Tick. Die Funktionsprüfung deckt den Nachrichtentransfer ab.

Im 30-Sekunden-Showcase unter Chrome 158 im Headless-Modus (Ultra, 1080p, bis 120 FPS, WebGPU über Metal) lagen die zwei Läufe vorher bei 56 und 55 FPS, danach bei 55 und 55 FPS. Die Framezeit lag in beiden Ständen bei rund 18 ms. Die vom Browser ausgegebenen GPU-Stichproben lagen vorher bei 3,1 und 3,6 ms, danach bei 3,0 und 3,1 ms. Zwei Läufe je Stand reichen hier für keinen belastbaren FPS- oder GPU-Zeitgewinn.

Ein zusätzlicher Headless-Vergleich mit Firefox 161 (High, 1080p, bis 120 FPS, WebGL2) ergab jeweils 40 FPS bei 25,1 ms Framezeit. Firefox lieferte für diesen Lauf keine GPU-Zeit.

### Funktionsprüfung

- `npm ci` und der lokale Build mit TypeScript-Prüfung und Vite waren erfolgreich. `git diff --check` war ohne Befund.
- In 45.360 simulierten Updates über alle 14 Level, drei Schwierigkeiten und drei Routenvarianten stimmten die Spielzustände überein. Der Vergleich umfasste außerdem 1.930 Updates der Showcase-Route, 180 Vergleiche der Szeneninstanzen und 400 bytegleiche Worker-Frames mit wechselnder Regendichte und Puffertransfer.
- Chrome startete das Spiel in allen vier Grafikstufen. Der Test betätigte Bewegung, Sprung, Angriff, Pause und Fortsetzen. Geprüft wurden auch der WebGPU-Pfad mit Worker und der erzwungene WebGL2-Ersatzpfad. Bei einem festen Zeitablauf waren je drei Frames der Canvas-Spielgrafik für High und Ultra vor und nach der Änderung pixelgleich.
- In Firefox wurden der deutsche Startbildschirm sowie Start, Pause und Fortsetzen geprüft.
- Eine vollständige manuelle Spielrunde sowie Prüfungen in Safari und auf Mobilgeräten stehen aus. Die Pixelprüfung erfasst die Canvas-Ebene. Für die GPU-Ebene wurden Instanzdaten und Renderer-Start geprüft.

## Lokaler 3D-Test

Unter `?drone3d=1` zeichnet Three.js die Spielerfiguren, Patrouillen, Wächter und Plattformblöcke in allen Leveln. Figur und Gegner bewegen sich als animierte Modelle. Die Blöcke werden aus 3D-Geometrie gerendert und nach Typ und Farbgebung zwischengespeichert. Die Trefferflächen und die Spielregeln bleiben gleich. Fehlt WebGL2, verwendet das Spiel die 2D-Grafik.

Im Headless-Test mit Chrome 158 waren Figur, Gegner und Blöcke in Level 1 gemeinsam sichtbar. Ein separater Renderingtest deckte die beiden Spielerfiguren, eine Patrouille, einen Wächter und alle acht Blocktypen ab. Der lokale Build, Spielstart, Pause, Fortsetzen und der 2D-Rückfall bei blockiertem WebGL2 wurden geprüft. Für die erweiterte 3D-Ansicht liegen noch keine Messungen der Bildrate auf Mobilgeräten vor.

Jeder der 14 Sektoren hat eigene 3D-Formen und Materialien für Patrouillen, Wächter, Stege und Wände. In Chrome wurden alle 14 Level über die Startlevel-Auswahl geladen. Eine Modellübersicht zeigte 56 unterschiedliche Ansichten dieser vier Gruppen. Vollständige Spieldurchläufe durch alle Level stehen noch aus.

Vor den bestehenden Kulissen bewegen sich jetzt eigene 3D-Objekte pro Level, etwa der Lastenaufzug in Neon Undercity, die Reaktorringe in Violet Reactor und das Bohrwerk in Terra Core Citadel. Mit dem Aufstieg verschiebt sich die Ebene langsamer als das Spielfeld. Der Renderer begrenzt die Größe des Hintergrundpuffers auf 720 Pixel an der längsten Kante und aktualisiert ihn höchstens 30-mal pro Sekunde.

Nach dem Levelabschluss tanzt das 3D-Robotermodell auf der bestehenden Bühne. In Chrome wurden die Hintergrundanimationen aller 14 Level und der Übergang nach dem Tanz für Level 1 und 14 mit vorbereitetem Spielzustand geprüft. Die 2D-Ansicht bei blockiertem WebGL2 blieb spielbar.
