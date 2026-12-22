# donatr

React (SSR) + MUI front end and a JSON API, both run as workers by `@koeroesi86/node-webserver-cli`. SQLite through Kysely. TypeScript, Jest. No Next.js and no shadcn here.

## Commands

- `npm test` runs lint, type check, fallow, unit and integration tests. Single suite: `npm run jest -- <path part>`.
- `npm run fallow` checks for unused code, duplication and complexity. CI fails on any finding. CRAP scores need the unit test coverage, so run `npm run test:unit` first.
- `npm run test:e2e` runs Playwright against `./build`, so run `npm run bundle` first. First time: `npx playwright install chromium`.
- `npm start` serves http://localhost:3000 from `./build`, with data in `./.data`.
- `npm run db:schema` regenerates `src/providers/sqlite/schema.generated.ts` after adding a migration.
- Node comes from `.nvmrc`. A SessionStart hook puts it on `PATH`, so don't source `nvm.sh` in each command.

## Map (`src/`)

- `api.ts`, `api-routes/`: REST API under `/api`. Route and access helpers are in `api-routes/routes.ts`.
- `ssr.tsx`, `ssr-routes/`, `components/ssr-*`: server rendering. `client.tsx`, `serviceWorker.tsx`: browser.
- `utils/routes.tsx`: client routes. `utils/router.ts`: the router behind API and SSR.
- Tests: unit tests next to the source in `src/`. `tests/integration/` (Jest, node): workers against a real database. `tests/e2e/` (Playwright): the built app in a browser, data in `tests/e2e/seed.mts`.
- `components/<kebab-name>/index.tsx` with `index.test.tsx` next to it. `hooks/`, `redux/`: data fetching and state.
- `providers/sqlite/`: storage, `migrations/`, and row schemas in `records.ts`.
- `types/index.ts`: shared types. `test/renderWithProviders.tsx`: component test setup, messages render as their ids.

## Translations

English source is `providers/translations/en.ts`, other languages live in the database. To find or add missing ones on a deployed site, use `scripts/translations.mts` instead of writing a new script:

```shell
node scripts/translations.mts missing                        # keys missing per language, with the English text
TRANSLATE_CODE=<access code> node scripts/translations.mts add <file.json>   # {"hu-HU": {"key": "text"}}
```

`add` only fills in missing keys and saves a backup first. Ask before running it: it changes the live site. Never commit an access code.

## Keeping context small

- Use the map above to open only the files a task needs, not whole folders with `cat`.
- For issues and PRs ask `gh` for the fields needed (`gh issue view <n> --json title,body,comments`).
- In a worktree, symlink `node_modules` from the main checkout instead of installing again.
