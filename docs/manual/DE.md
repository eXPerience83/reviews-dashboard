# Benutzerhandbuch — Google Reviews Dashboard

> Version v0.2.0, für die stabile Veröffentlichung vorbereitet. Der Kandidat hat die Abnahme in der Chrome-Referenzumgebung bestanden (#10); eine umfassende muttersprachliche Prüfung und installationsspezifische Validierung wurden nicht durchgeführt. Veröffentlichung und finales Artefakt: #12.

## 1. Schnellstart

Benötigt werden Google Chrome und die Datei `generar_dashboard.html` aus dem freigegebenen Build. Öffnen Sie sie direkt als lokale Datei (`file://`). Node, Python, Server, Erweiterungen oder zusätzliche Installation sind nicht erforderlich. Manueller Import und Export funktionieren offline. Apify ist optional.

Beginnen Sie mit der [fiktiven Demo](../demo/README.md). Laden Sie beide Beispieldateien unverändert herunter. Wählen Sie JSONL/JSON als Quelle, importieren Sie `reviews.jsonl` und optional `config.json`. Klicken Sie auf **Dashboard erstellen**, öffnen Sie das heruntergeladene HTML und wählen Sie **Gesamter importierter Zeitraum**. Erwartet werden 5 gewertete Rezensionen, ein Durchschnitt von 3,8 Sternen und 2 von der Geschäftsstatistik ausgeschlossene Rezensionen (3 in der Ausschlusskennzahl einschließlich der Mehrfachnennung). Die Demodaten haben feste Datumswerte.

## 2. Dashboard erstellen

1. Wählen Sie eine oder mehrere Apify-kompatible JSONL- oder JSON-Dateien. CSV wird nicht unterstützt.
2. Wählen Sie ein Geschäft, wenn mehrere erkannt werden. Jedes Dashboard betrifft genau ein Geschäft.
3. Importieren Sie optional dessen Konfigurations-JSON. Bei abweichender Identität wählen Sie ein anderes Geschäft oder fahren ohne Konfiguration fort. Erzwingen Sie keine Übereinstimmung.
4. Standardmäßig werden Erfassungen konsolidiert. Alternativ können Sie die neueste oder eine bestimmte vollständige Erfassung wählen. Beobachtungen mit gleicher ID werden abgeglichen; ältere, in der neuesten Erfassung fehlende Beobachtungen können zu Prüfdatensätzen werden. Widersprüchliche Duplikate innerhalb einer Erfassung werden blockiert.
5. Prüfen Sie die Zusammenfassung, klicken Sie auf **Dashboard erstellen**, speichern und öffnen Sie `dashboard_tienda_<store_id>.html`.

Die gemeinsamen Screenshots zeigen r51 (`f5e0d64634fe24bb`) mit der fiktiven Demo auf Spanisch. Für die Software dieses Kandidaten gilt [LICENSE](../../LICENSE.md); CC-BY-Daten haben separate Bedingungen.

![Generator mit fiktiven Beispieldateien](../images/generator-files.webp)

Ohne Konfiguration gelten monatlich 200 Rezensionen pro Geschäft und 20 je Vertriebsmitarbeiter als Ziele. Die automatische Namenserkennung dient als Anhaltspunkt. Prüfen Sie Personen und Aliasse stets manuell.

Neue Importe benötigen die ursprüngliche `reviewId` jeder Rezension. Zeilen ohne überprüfbare ID werden ausgelassen und gemeldet; sie belegen keine vollständige Abdeckung. Eine Erfassung ohne gültige IDs wird abgelehnt. Ältere vollständige Sicherungen behalten lokale IDs als ungeprüft bei, ohne sie automatisch aufzuwerten.

## 3. Bericht lesen

Der Anfangszeitraum umfasst die letzten 30 Kalendertage einschließlich heute. Sie können den aktuellen Monat, einen Monat aus den Daten oder Gesamter importierter Zeitraum wählen. Monatsziele werden nicht anteilig berechnet; für den Gesamtzeitraum wird der Vergleich mit dem monatlichen Filialziel nicht angezeigt. Die Rangliste zeigt weiterhin das Monatsziel und den Zielerreichungsgrad jedes Mitarbeiters; die Warnungen vergleichen weiterhin die jeweilige Anzahl mit diesem Ziel. Fehlende oder ungültige Datumswerte können im Gesamtzeitraum erscheinen, jedoch nicht in zeitlich begrenzten Ansichten.

Für die Zeitraumrechnung werden Zeitstempel mit Zeitzone in Europe/Madrid interpretiert; Kalenderdaten ohne Zeitzone bleiben erhalten. Beim Vergleich des laufenden Monats mit dem Vormonat wird der vollständige Vormonat verwendet, nicht die gleiche Anzahl von Tagen.

- Übersicht: gewertete Rezensionen, Durchschnittsbewertung, Verteilung und Ziele. Globale Google-Kennzahlen gehören, sofern vorhanden, zur Erfassung und nicht zur Berechnung für den gewählten Zeitraum.
- Rangliste: Genau eine erkannte ranglistenberechtigte Person erhält individuelle Anrechnung. Mehrere berechtigte Nennungen zählen nur für das Geschäft, ohne individuelle Doppelzählung. Berechtigte Personen ohne Rezensionen bleiben sichtbar.
- Rezensionen: Filtern Sie identifizierte, nicht identifizierte, mehrfache Nennungen, Einträge außerhalb der Rangliste und Prüfdatensätze. Prüfen Sie den Text vor einer Korrektur der Zuordnung. Automatische Treffer beweisen weder Identität noch Leistung. Die Karten für Rezensionen im Zeitraum und zur Kontrolle öffnen die gefilterte Rezensionenansicht, ohne den Zeitraum zu ändern. Die Ausschlussfilter unterscheiden Bearbeitung, mehrere Mitarbeitende, Ranglisteneinstellungen und andere Gründe; Mehrfachnennungen zählen für das Geschäft, nicht für das Ranking.
- Warnungen: gewertete Rezensionen mit höchstens 3 Sternen sowie Sitzungswarnungen. Bearbeitete und andere ausgeschlossene Rezensionen bleiben sichtbar, zählen aber nicht. Ein mögliches Fehlen beweist keine Löschung durch Google. Bei Konsolidierung zählen alte Prüfdatensätze nicht; bei inkrementellen Aktualisierungen führt bloßes Fehlen nicht automatisch zum Verlust der bisherigen Anrechnung.
- Vergleiche nutzen verfügbare anrechenbare Rezensionen einschließlich des erhaltenen Verlaufs. Unsichere Abdeckung wird in Übersicht, Rangliste und JPG angezeigt; ohne anrechenbare Vordaten werden weder null noch Differenz abgeleitet. Eine Teilerfassung belegt keinen Rückgang.

![Übersicht und Kennzahlen der fiktiven Demo](../images/dashboard-summary.webp)

![Mitarbeiter-Rangliste der fiktiven Demo](../images/dashboard-ranking.webp)

## 4. Personaleinstellungen

Öffnen Sie die Einstellungen. Fügen Sie Mitarbeitende und kommagetrennte Aliasse hinzu (vereinbarte Varianten oder Spitznamen). Legen Sie Geschäfts- und Einzelziele fest. Klicken Sie auf **Alle Änderungen anwenden**, bevor Sie die Ergebnisse prüfen. Zuordnungen lassen sich auch in der Rezensionsübersicht korrigieren.

Aktiv und in der Rangliste: individuell anrechenbar, auch bei null Rezensionen sichtbar. Aktiv außerhalb der Rangliste: identifizierbar, aber ohne individuelle Anrechnung. Ignoriert: keine Zuordnung zu dieser Identität und keine automatische Neuerstellung. Führen Sie Aliasse in einer aktiven Zielperson zusammen, ohne Ziele zu verdoppeln. Beim Ignorieren oder Reaktivieren einer bestehenden Gruppe bleibt die Zusammenführung erhalten. Führen Sie verschiedene Personen nicht allein wegen gleicher Namen zusammen.

Mehrdeutige zusammengesetzte Namen erfordern eine manuelle Prüfung. Eine ausdrückliche Konfiguration hat Vorrang vor dem Katalog. Verwenden Sie automatische Ranglisten nicht als abschließende Personalbewertung.

Ändern Sie die Oberflächensprache oder das Design in den Einstellungen und wenden Sie die Änderungen an. v0.2.0 bietet sechs experimentelle Oberflächensprachen. Der auf v0.2.0 folgende Kandidat r55 (#52) ergänzt Valencianisch, Katalanisch, Baskisch und Galicisch (insgesamt zehn Sprachen). Fehlt Chrome in r55 die Intl-Unterstützung für regionale Formate, verwenden Datum und Zahlen es-ES, ohne die Sprachpräferenz oder die Analysezeitzone Europe/Madrid zu ändern. Die Originaldaten der Rezensionen werden nicht verändert. Das Design betrifft HTML und JPG, nicht die Berechnungen. Fünf Designs stehen zur Auswahl: Blau (Standard), Gelb, Grün, warmes Orange und Violett.

![Personal-, Sprach- und Designeinstellungen](../images/dashboard-config.webp)

## 5. Daten aktualisieren und Verlauf erweitern

Unter **Daten aktualisieren** wählen Sie **JSON/JSONL importieren** für eine neue Erfassung desselben Geschäfts. Prüfen Sie die Vorschau und klicken Sie auf **Aktualisierung anwenden** oder verwerfen Sie sie. Vor Bestätigung ändert sich der Bericht nicht. Aktualisierungen anhand der ID erhalten ältere, nicht erneut beobachtete Datensätze sowie feststehende Ausschlüsse; gehen Sie nicht von vollständiger Abdeckung aus.

Für ältere Dateien verwenden Sie **Verlauf erweitern (mehrere JSON/JSONL)**. Der Stapel wird gemeinsam geprüft und angewendet. Alte Beobachtungen überschreiben keine neueren und ändern nicht die globalen Kennzahlen der neuesten Erfassung. Verlässliche Daten und Identitäten sind erforderlich. Mehrdeutige lokale IDs, Identitätskonflikte oder widersprüchliche Duplikate können zur Ablehnung des Stapels führen, um Kennzahlen zu schützen. Ändern Sie keine IDs, um den Import zu erzwingen.

![Vorschau der inkrementellen Datenaktualisierung](../images/dashboard-update.webp)

## 6. Optionale Erfassung mit Apify (online)

Verwenden Sie Ihr eigenes Konto, ein persönliches Token und nur Geschäfte und Daten, zu deren Verarbeitung Sie berechtigt sind. Prüfen Sie die Bedingungen von Google und Apify. Geben Sie keine Tokens oder personenbezogenen Daten weiter. Zur Tokenverwaltung siehe [offizielle Apify-Dokumentation](https://docs.apify.com/integrations/api).

Wählen Sie im Generator Apify als Quelle und geben Sie einen Google-Maps-Link oder eine Place ID ein. Im Dashboard ist das Ziel an das Geschäft gebunden und nicht editierbar. Anfangswerte: 90 Kalendertage, höchstens 600 Rezensionen und beantragtes Limit 0,75 USD. Prüfen und ändern Sie diese Werte. Die Felder erlauben 1–365 Tage, 1–5000 Rezensionen und 0,01–10 USD. Erfassungssprache und Oberflächensprache sind getrennt: Der aktuelle Anbieter fordert `es` an, ohne damit die tatsächliche Sprache der Texte festzustellen.

Prüfen Sie vor **Rezensionen abrufen** aktuelle Preise, Konto, Ziel, Zeitraum, Höchstzahl und beantragtes USD-Limit; bestätigen Sie die Zustimmung. Kosten können auch bei wenigen oder keinen Rezensionen entstehen. Die endgültigen Kosten werden vom Dienst gemeldet oder bleiben unbekannt. Genaue Kosten und Abdeckung sind nicht garantiert. Umgehen Sie keine fehlgeschlagene Vorabprüfung (Preflight).

Verfolgen Sie den Fortschritt. Bei Verbindungsfehler nach dem Start wiederholen Sie den POST nicht, sondern prüfen den Lauf in Ihrem Konto. Mit einer vorhandenen Run ID und dem zugehörigen Token ruft **Ergebnisse wiederherstellen** Ergebnisse dieses Laufs ab, ohne einen neuen zu starten. Abbruch ist auf von der Sitzung gestartete und kontrollierte Läufe beschränkt; Schließen des Tabs beendet keinen entfernten Lauf. Verwalten Sie andere Läufe in Apify.

Klicken Sie im Generator vor dem Erstellen auf **Geschäft bestätigen und Rezensionen verwenden**. Prüfen Sie im Dashboard die Vorschau und wenden Sie die Aktualisierung an. Bei API-Fehlern behalten Sie die vorhandenen Daten und importieren manuell. Deaktivieren Sie CORS nicht und verwenden Sie keine öffentlichen Proxys. Das Token bleibt im Arbeitsspeicher und wird nicht in HTML, Konfiguration oder Sicherungen gespeichert.

## 7. Speichern, exportieren und wiederherstellen

| Datei | Verwendung |
| --- | --- |
| Dashboard-HTML | Daten und Konfiguration; Aktualisiertes Dashboard speichern wählen und Download vor dem Schließen prüfen. |
| Konfigurations-JSON | Mitarbeitende, Aliasse, Ziele und Einstellungen; kein Rezensionsverlauf. |
| JSONL beobachteter Rezensionen | Beobachtungen der letzten Erfassung/Aktualisierung; keine vollständige Verlaufssicherung. |
| Vollständige JSON-Sicherung | Verlauf, Herkunft, Warnungen und Konfiguration; nur im aktualisierten Generator wiederherstellen. |
| Ranglisten-JPG | Bild für Zeitraum und Design; keine Datensicherung. Kann Namen und Kennzahlen enthalten: nur berechtigt weitergeben. |

Beim Export der Konfiguration werden ausstehende Konfigurationsänderungen zuerst angewendet. Der Export ersetzt weder das Speichern des aktualisierten HTML noch eine vollständige JSON-Sicherung, wenn Rezensionen und Verlauf erhalten bleiben sollen.

Wenden Sie Änderungen an und speichern Sie das aktualisierte HTML. Chrome nutzt den normalen Download; Dateien werden nicht automatisch überschrieben. Zum Ersetzen einer älteren Datei aktivieren Sie die Abfrage des Speicherorts und prüfen den Dateinamen. Öffnen Sie die heruntergeladene Datei erneut, bevor Sie eine ältere Kopie löschen. Der Browser speichert Sitzungsänderungen nicht selbstständig.

Zur Wiederherstellung öffnen Sie den aktualisierten Generator, wählen die Dashboard-JSON-Sicherung im Bereich für vollständige Sicherungen, klicken auf **Wiederherstellen und Dashboard erstellen**, bestätigen die Zusammenfassung und öffnen das neue HTML. Importieren Sie eine Sicherung nicht als Rezensionserfassung. Bewahren Sie private Sicherungen auf und prüfen Sie Identität, Zählwerte und Konfiguration.

![JPG-Export der Rangliste](../images/ranking-export-jpg.webp)

![Wiederherstellung einer vollständigen JSON-Sicherung im Generator](../images/generator-restore.webp)

## 8. Fehlerbehebung und Datenschutz

- Keine Einträge im Zeitraum: Gesamter importierter Zeitraum wählen und Daten sowie Abdeckung prüfen.
- Unpassende Konfiguration oder abgelehnte Erfassung: Geschäft, Daten, Format, IDs und Grenzen prüfen. Keinen Import erzwingen oder Ausschlüsse zur Erhöhung der Zahlen entfernen.
- Unbekannte oder falsch zugeordnete Rezension: Aliasse und Status prüfen, Änderungen anwenden; mögliche Nachnamen nicht als belegte zusammengesetzte Vornamen behandeln.
- API-, Berechtigungs-, Kontingent- oder CORS-Fehler: lokale Datei behalten, Konto prüfen und manuell importieren. Keine kostenpflichtigen Läufe nur zu Testzwecken starten.
- Verlorene Änderungen: richtige gespeicherte HTML-Datei öffnen oder vollständige Sicherung wiederherstellen. Die Konfiguration allein stellt Rezensionen nicht wieder her.
- Einzelner Google-Link: nur mit kompatiblen Identifikatoren verfügbar; inoffizielles Format, das möglicherweise nicht funktioniert. Öffnen ist eine ausdrückliche Online-Aktion.
- Bei einer Fehlermeldung Version, Revision und Fingerabdruck aus den Informationen notieren. Nur Zählwerte und bereinigte Fehler weitergeben, nie Tokens, Run IDs, Namen, Adressen, Rezensionsdaten oder Produktionsdateien.

Dateien bleiben lokal, außer bei ausdrücklichen Online-Aktionen. Schützen Sie heruntergeladene HTML-, JSONL-, JSON- und JPG-Dateien; sie können personenbezogene Informationen enthalten. Laden Sie keine realen Daten auf GitHub hoch und verteilen Sie Geschäftsdateien nicht ohne Berechtigung. Siehe [Lizenz](../../LICENSE.md), [Herkunft der Namensdaten](../NAME_CATALOG_SOURCES.md) und [Chrome-Abnahme](../SMOKE_TEST.md). Der Quellcode ist unter Lizenz verfügbar, nicht OSI-Open-Source; eine Nutzung durch jedes Unternehmen ist damit nicht erlaubt.
