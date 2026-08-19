# SlimD

A lightweight weight-tracking diary. Log daily measurements, watch the trend,
and keep short notes — a small full-stack app used to bootstrap and demonstrate
the development environment.

## Stack

- **Client**: React + TypeScript + Vite, with a Recharts trend line.
- **Server**: Node.js + Express REST API, persisting entries to a JSON file
  (`server/data/entries.json`) so there are no native build steps.
- **Workspaces**: npm workspaces tie the two packages together.

## Requirements

- Node.js >= 20 (repo is developed against Node 22)

## Getting started

```bash
npm install          # installs both workspaces
npm run dev:server   # API on http://localhost:3001
npm run dev:client   # UI on http://localhost:5173 (proxies /api -> 3001)
```

Open http://localhost:5173 and add a measurement.

## API

| Method | Path                | Description                        |
| ------ | ------------------- | ---------------------------------- |
| GET    | `/api/health`       | Health check                       |
| GET    | `/api/entries`      | List entries (sorted by date)      |
| POST   | `/api/entries`      | Create an entry `{date, weightKg}` |
| DELETE | `/api/entries/:id`  | Delete an entry                    |

Example:

```bash
curl -s -X POST http://localhost:3001/api/entries \
  -H 'content-type: application/json' \
  -d '{"date":"2026-08-19","weightKg":72.5,"note":"after run"}'
```

## Cloud Agent environment

`.cursor/environment.json` installs dependencies via `npm install` and runs the
`server` and `client` dev servers as persistent terminals.
