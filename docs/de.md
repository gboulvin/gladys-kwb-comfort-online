# KWB Comfort Online

Lesen Sie Ihren KWB-Biomassekessel (Regelung Comfort 3 / Easyfire) in Gladys aus.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **KWB Comfort Online** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Die Integration liest den Kessel **lokal** über Modbus TCP in Ihrem Heimnetz aus: Ein KWB-Cloud-Konto ist nicht nötig. Aktivieren Sie an der Kesselregelung die Modbus-TCP-Schnittstelle und tragen Sie ein:

- **IP-Adresse des Kessels** (Pflicht) und **Modbus-TCP-Port** (standardmäßig 502);
- **Modbus-Geräte-ID** (standardmäßig 1);
- **Aktualisierungsintervall**: 60 bis 3600 Sekunden (standardmäßig 300).

Mit **Verbindung testen** prüfen Sie die Adresse.

## Geräte

Es wird ein schreibgeschütztes Gerät **KWB-Kessel** angelegt: Anlage in Betrieb, Kesseltemperatur, Abgastemperatur, Flammtemperatur, Raumtemperatur (Heizkreis 1), Warmwassertemperatur und Kesselleistung (%). Öffnen Sie den Reiter Entdeckung und fügen Sie es hinzu.

## Szenen und Dashboards

- Auslöser **Kessel ein- oder ausgeschaltet**: wird ausgelöst, wenn die Anlage startet oder stoppt (Filter auf den neuen Zustand; Variable `state`).
- Auslöser **Kessel nicht erreichbar**: wird ausgelöst, wenn der Kessel nicht mehr antwortet (Variable `host`).
- Aktion **Kessel jetzt auslesen**: liest den Kessel sofort aus; Ausgaben `running` und `boiler_temperature`.
- Widget **KWB-Kessel**: Kessel- und Warmwassertemperatur, Leistung, Anlagenzustand und Aktualisieren-Taste.

## Grenzen

Ein Kessel pro Integration. Die Registeradressen folgen den von der Home-Assistant-Community für den Easyfire dokumentierten; Temperaturen werden in Zehntelgrad gelesen. Sollwerte und Heizmodi sind noch nicht schreibbar. Das Cloud-Portal KWB Comfort Online hat keine öffentliche API und wird nicht verwendet.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-kwb-comfort-online/issues).
