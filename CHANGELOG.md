# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-03

### Added

- First version of the KWB Comfort Online integration: a read-only KWB boiler device (plant state, boiler, flue gas, flame, room and hot water temperatures, power) read over local Modbus TCP, with a "Test the connection" button.
- Scene triggers `boiler_state_changed` and `boiler_unreachable`, scene action `refresh_boiler`, and the `boiler_status` dashboard widget.
- English, French, German and Spanish manifest texts and documentation, and a cover image.

### Changed

- The Gladys integration SDK is at its latest version (0.16.1, already the one of the template).

### Removed

- The demo devices, the Open-Meteo example and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-kwb-comfort-online/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-kwb-comfort-online/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-kwb-comfort-online/releases/tag/v1.1.0
