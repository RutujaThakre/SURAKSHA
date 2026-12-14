# SURAKSHA demo frontend

SURAKSHA is an Angular demonstration app backed only by fictional synthetic data. It is not connected to an investigation system and does not authenticate users or authorize access.

## Run locally

```bash
npm install
npm start
```

The development server opens the app at `http://localhost:4200`. Use `npm run build` for a production build and `npm test -- --watch=false` for the Vitest suite. There is no lint script configured in this repository.

## Current screens

- `/login` — standalone demo login using the public synthetic credentials in `public/mock-data/demo-users.json`.
- `/dashboard` — synthetic hotspot map, filters and KPIs calculated from the filtered hotspot records.
- `/locations` — historical location observations with profile/date filtering, map, timeline and accessible table.
- `/criminals` — synthetic profile directory in a Material table, with the latest recorded location shown in a card-style dialog.
- `/reports` — four Highcharts views for hotspot counts, areas by crime category/severity, case status, and weekly profile location observations.
- `/cases` — an explicit demo-scope placeholder; case-management workflows are not implemented.
- Unknown paths show an in-shell 404 page.

## Data and integrations

Location data is loaded through `LocationRepository` and dashboard hotspot data through `HotspotRepository`, both from `public/mock-data`. The repositories validate fixture shapes, share successful responses, and clear failed cache entries so a later request can retry. Replace these repositories at the feature boundary when integrating a real API.

Leaflet uses OpenStreetMap tiles and displays its required attribution. Tile requests go to the configured public tile service. Do not pass profile names, notes, or other record details to the tile provider. The map uses only synthetic coordinates. Any sequence of observations represents record chronology, not a travel route.

## Preferences and accessibility

Light/dark theme, English/Hindi/Marathi language, larger text, high contrast, and reduced motion preferences are saved in browser local storage. Language changes update document language and date formatting. Stored values are presentation preferences only; no credentials or investigation data are stored there. Theme and language state are applied before Angular starts when storage is available. Application select controls use ng-select with shared theme tokens.

The login screen uses a frontend-only synthetic credential check and protects the app shell with an in-memory session guard. The demo interceptor adds its mock bearer token only to same-origin `/api/` requests; public mock JSON and external hosts are excluded. Production authentication, server-side authorization, and production APIs are not implemented. The interface includes translated navigation and primary dashboard, filter, profile and location-history controls; synthetic fixture names and some detailed map/case copy remain in English. Map views have corresponding timeline/table content, but this demo has not been audited for WCAG 2.2 AA; keyboard, screen-reader, contrast, zoom, and responsive behavior still need manual review.

The login page checks only the public demo JSON and places its mock JWT-shaped token in memory. Anyone can read or bypass this frontend-only flow. The credential and token are fictional, unsigned demonstration values and must not be reused for real accounts or treated as authentication security.
