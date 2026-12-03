# KWB Comfort Online

Read your KWB biomass boiler (Comfort 3 / Easyfire controller) in Gladys.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **KWB Comfort Online** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

The integration reads the boiler **locally**, over Modbus TCP, on your home network: no KWB cloud account is needed. On the boiler controller, enable the Modbus TCP interface, then fill in:

- **Boiler IP address** (required) and **Modbus TCP port** (502 by default);
- **Modbus unit id** (1 by default);
- **Refresh interval**: 60 to 3600 seconds (300 by default).

Use the **Test the connection** button to check the address.

## Devices

One read-only **KWB boiler** device is created, with: plant running, boiler temperature, flue gas temperature, flame temperature, room temperature (heating circuit 1), hot water temperature and boiler power (%). Open the Discovery tab and add it.

## Scenes and dashboards

- Trigger **Boiler switched on or off**: fires when the plant starts or stops (filter on the new state; variable `state`).
- Trigger **Boiler unreachable**: fires when the boiler stops answering (variable `host`).
- Action **Read the boiler now**: reads the boiler immediately; outputs `running` and `boiler_temperature`.
- Widget **KWB boiler**: boiler and hot water temperatures, power, plant state and a refresh button.

## Limits

One boiler per integration. The register addresses follow the ones documented for the Easyfire by the Home Assistant community; temperatures are read in tenths of a degree. Settings (setpoints, heating modes) are not writable yet. The KWB Comfort Online cloud portal has no public API, so it is not used.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-kwb-comfort-online/issues).
