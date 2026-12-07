# Tournament Creator

A demo app for managing players, teams and tournaments, built with Next.js and Material UI.

## Getting started

You need Node.js 22.12 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command                | What it does                    |
| ---------------------- | ------------------------------- |
| `npm run dev`          | Runs the app for development    |
| `npm run build`        | Builds the app for production   |
| `npm start`            | Runs the production build       |
| `npm test`             | Runs the tests                  |
| `npm run typecheck`    | Checks types                    |
| `npm run lint`         | Runs ESLint                     |
| `npm run format:check` | Checks formatting with Prettier |

## Structure

- `app/`: pages, and the server functions that save data (`actions.ts`)
- `components/`: the user interface, grouped by section
- `lib/`: types, validation, sample data and the data store

Only code in `app/` uses `lib/store.ts`. Components get their data as props, so you can replace the store with a database without changing them.

## Limitations

- **Data is kept in memory.** It starts from sample data and resets when the server restarts. Add a database before hosting the app on a serverless platform or running more than one instance.
- **There is no login.** Anyone who can reach the app can add entries. Add access control before hosting it publicly.
- **Not built yet:** creating tournaments, brackets based on real results (the one shown is a sample), editing and deleting, player filters, and the events feed.
