# Dog Breed Explorer

React Native + TypeScript app for Dog API v2 breeds. Works offline after first sync.

## Setup

```bash
npm install
cp .env.example .env
cd ios && pod install && cd ..
npm start
npm run ios   # or npm run android
```

## Features

- Fetch all breeds (paginated) + groups
- AsyncStorage cache, sync banner, reconnect refresh
- Search + filters (group, size, coat, hypoallergenic, traits)
- Detail: Overview / Traits / Gallery (with attribution)

UI is plain on purpose.

## Stack

Zustand, React Query, AsyncStorage, React Navigation, FastImage

See `docs/` for architecture, decisions, performance.

## Screenshots

`docs/screenshots/` — listLight, listDark, filtersApplied, offlineBanner, detailOverview, detailTraits, detailGallery, perfMonitor

## Tests

```bash
npm test
```
