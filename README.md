# KWB Comfort Online

Read your KWB biomass boiler (Comfort 3 / Easyfire controller) in Gladys: temperatures, power, plant state, scenes and a dashboard widget. Local Modbus TCP, no cloud account.

An external integration for [Gladys Assistant](https://gladysassistant.com), built with the official SDK [`@gladysassistant/integration-sdk`](https://github.com/GladysAssistant/integration-sdk-js) (`^0.16.1`), from the [official JavaScript template](https://github.com/GladysAssistant/integration-template-js).

> Status: in development. Follow the progress in the [issues](https://github.com/gboulvin/gladys-kwb-comfort-online/issues).

## Install

From Gladys: **Integrations** → external integrations store → **KWB Comfort Online** → **Install**.

User documentation: [English](docs/en.md) · [Français](docs/fr.md) · [Deutsch](docs/de.md) · [Español](docs/es.md).

## Develop

```bash
npm install
npm test
npm run lint
npm run format:check
```

Edit in the browser: https://github.dev/gboulvin/gladys-kwb-comfort-online · Open in a codespace: https://codespaces.new/gboulvin/gladys-kwb-comfort-online

The Docker image is published by the **Release** workflow as `ghcr.io/gboulvin/gladys-kwb-comfort-online:1.0.0`. SDK reference: [SDK README](https://github.com/GladysAssistant/integration-sdk-js#readme). Manifest and release process: [template README](https://github.com/GladysAssistant/integration-template-js#readme).

## License

[Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0)
