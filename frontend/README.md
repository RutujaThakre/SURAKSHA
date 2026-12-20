# SURAKSHA

SURAKSHA is a frontend demonstration of a public-safety intelligence workspace. It shows how an analyst could review hotspot summaries, inspect synthetic profiles and location observations, and explore report trends from one application.

All records and credentials are fictional sample data. The application is not connected to police systems and must not be used to store, investigate, or make decisions about real people.

## Use case and user journey

An analyst signs in to the demo, reviews the dashboard's hotspot map and summary cards, adjusts geographic, date, crime, severity, and case-status filters, then applies the selection. They can open the profile directory, view a profile's latest recorded observation, search location data by profile or associated record details, and review aggregate reports.

## Features

- **Login:** checks the sample credentials in `public/mock-data/demo-users.json` and starts an in-memory demo session.
- **Dashboard (`/dashboard`):** displays hotspot heat and marker layers with summary cards. Filter selections are drafts until **Apply Filters** is clicked; **Reset** restores and applies defaults.
- **Criminals (`/criminals`):** displays 500 synthetic profiles in a virtual-scrolling Material table. Each profile is joined to its latest available location record; **View Location** opens a detail dialog.
- **Locations (`/locations`):** combines profiles, investigation cases, and location records. Users can filter by profile and date, search profile and linked record/case details, inspect the map and observation table, and open either panel in fullscreen.
- **Reports (`/reports`):** presents four Highcharts views: hotspot counts, area severity by crime category, case statuses, and weekly location observations. Available datasets are shown independently if another request fails.
- Unknown routes show an in-app not-found page. There is no case-management screen or workflow.

## Architecture

The application uses standalone Angular components and lazy-loaded routes. The shared `MainLayout` provides navigation, the header, and footer around authenticated application pages.

```text
Angular feature components
  ├── HttpClient ──> public/mock-data/*.json
  ├── GlobalFilter ──> dashboard map and summary cards
  └── Theme / I18n / AuthService ──> shared preferences and demo session
```

- **Dashboard filters:** `DashboardFilters` loads its option lists from JSON and keeps draft selections locally. On apply, `GlobalFilter` publishes the selected filters. The map filters hotspot records and rebuilds its Leaflet layers; the resulting records also update the summary cards.
- **Maps:** Leaflet renders hotspot and historical location maps. OpenStreetMap supplies map tiles and is shown with attribution. Only synthetic coordinates are used.
- **Reports:** Highcharts renders each report in its own chart container. Data is loaded from the public hotspot, case, and observation fixtures.
- **Preferences:** `Theme` stores theme, language (English, Hindi, or Marathi), and accessibility preferences in browser local storage. Dark is the default theme; a saved user preference takes precedence.
- **Demo access:** `authGuard` protects application routes in the client, and `authInterceptor` adds the in-memory demo token only to same-origin `/api/` requests.

## Mock data

All JSON files under `public/mock-data` are served as public static assets and requested with `HttpClient`.

| Fixture | Used for |
| --- | --- |
| `demo-users.json` | Demo sign-in |
| `dashboard-filters.json` | Dashboard dropdown choices |
| `hotspots.json` | Dashboard map, summary cards, and hotspot reports |
| `criminals-profiles.json` | Virtual-scrolling criminals table |
| `profiles.json`, `location-records.json`, `cases.json` | Location intelligence, profile location details, and reports |

The criminals directory has its own larger profile fixture to demonstrate virtual scrolling without adding hundreds of choices to the location profile filter.

## Project structure

```text
src/app/core/       Shared auth, guards, interceptor, preferences, and translation
src/app/features/   Login, dashboard, criminals, locations, and reports
src/app/layout/     Main shell, navigation, header, footer, and not-found view
public/mock-data/   Public fictional JSON fixtures
```

## Run and verify

From the `frontend` directory:

```bash
npm install
npm start
```

The development server runs at `http://localhost:4200`.

```bash
npm run build
npm test -- --watch=false
```

## Deploy to Vercel

The included `vercel.json` configures the SPA route fallback and Angular build output. In Vercel, import the GitHub repository and set **Root Directory** to `frontend`. Use `npm install` for installation, `npm run build` for the build command, and `dist/frontend/browser` for the output directory. Deploy, then check `/`, `/dashboard`, and a direct refresh of `/locations`.

## Security and limitations

This is a static frontend demo, not a secure application. Mock JSON files are public, and client-side login and route guards can be bypassed. Do not add real credentials, personal information, or investigation data. Production use requires a trusted backend, real authentication and authorization, protected APIs, and appropriate operational and privacy review. Maps also require network access to OpenStreetMap's public tile service.

The interface includes labels, keyboard focus styling, translated navigation, and optional larger text, high contrast, and reduced motion settings. It has not received a formal accessibility conformance audit.
