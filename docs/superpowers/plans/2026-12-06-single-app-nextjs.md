# Single Next.js App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `toucreator-client` and `toucreator-server` with one Next.js app at the repository root, with working player and team creation and no high or critical `npm audit` findings.

**Architecture:** App Router pages read an in-memory store on the server and pass plain data to client components. Dialogs call server functions, which validate input, write to the store and revalidate the affected pages.

**Tech Stack:** Next.js 16, React 19, MUI 9, TypeScript 6, Vitest 5, ESLint 9, Prettier 3.

**Spec:** [2026-12-06-single-app-nextjs-design.md](../specs/2026-12-06-single-app-nextjs-design.md)

## Global Constraints

- Node `>=22.12.0`. Next needs 20.9, but Vitest 5 needs 22.12.
- Use only the dependencies listed in Task 1. Adding another needs the owner's approval.
- TypeScript stays on 6.0.x: `typescript-eslint` requires `<6.1.0`. ESLint stays on 9.x.
- No high or critical `npm audit` findings, including dev dependencies.
- Only files in `app/` and tests import `lib/store`. Components never do.
- Keep the current MUI look: default theme, no web fonts.
- Prettier: `semi: true`, `trailingComma: "none"`, `singleQuote: true`, `printWidth: 160`, `endOfLine: "auto"`.
- Use relative imports; there is no path alias.
- Controls for unbuilt features stay visible but disabled.
- Leave both `toucreator-*` directories untouched until Task 7. They are the reference for porting.
- Browser checks use whatever browser tool the session has. If there is none, ask the owner to do them; don't report them as passed.

## Review Focus

1. Age left blank: rejected with a message, not saved as 0 (Tasks 3 and 4).
2. Saving fails because the server is unreachable: the dialog stays open, keeps the input and shows a message (Tasks 4 and 5).
3. A server function receives malformed input such as `null` or wrong types: returns a validation message and doesn't throw (Task 3).
4. A player created on `/players` can be selected on `/teams` straight away, including in the production build (Task 5).
5. An unknown address such as `/nope`: shows a 404 page with working navigation and no tab selected (Task 1).

## File Map

| File | Responsibility |
|---|---|
| `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`, `.prettierrc`, `.prettierignore` | Tooling |
| `app/layout.tsx`, `app/globals.css`, `app/page.tsx` | Shell, body styles, redirect to `/players` |
| `app/{players,teams,tournaments}/page.tsx` | Read the store and render a panel |
| `app/actions.ts` | `createPlayer`, `createTeam` |
| `components/NavTabs.tsx` | Navigation |
| `components/players/{PlayersPanel,PlayersTable,CreatePlayerModal}.tsx` | Players section |
| `components/teams/{TeamsPanel,TeamCard,CreateTeamModal}.tsx` | Teams section |
| `components/tournaments/{TournamentsPanel,TournamentCard,TournamentStatusLabel,Bracket}.tsx`, `sampleBracket.ts` | Tournaments section |
| `lib/{types,countries,seed,store,validation}.ts` | Domain and data |
| `lib/store.test.ts`, `lib/validation.test.ts`, `app/actions.test.ts` | Tests |

---

### Task 1: App shell, navigation and tooling

**Files:**
- Create: the tooling files, `app/layout.tsx`, `app/globals.css`, `app/page.tsx`, the three section pages, `components/NavTabs.tsx`
- Copy: `favicon.ico`, `logo192.png`, `logo512.png`, `robots.txt` from `toucreator-client/public/` to `public/`
- Modify: `.gitignore`

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `start`, `typecheck`, `lint`, `format:check`, `test`; routes `/players`, `/teams`, `/tournaments`.

- [ ] **Step 1: Create the branch and commit the documents**

```bash
git switch -c refactor/single-nextjs-app
git add docs
git commit -m "docs: add single-app design and plan"
```

- [ ] **Step 2: Create `package.json` and install**

Name `tournament-creator`, version `0.2.0`, `private: true`, `engines.node: ">=22.12.0"`. Scripts:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "typecheck": "next typegen && tsc --noEmit",
  "lint": "eslint .",
  "format:check": "prettier --check .",
  "test": "vitest run"
}
```

```bash
npm install next@^16.5.0 react@^19.3.1 react-dom@^19.3.1 @mui/material@^9.6.0 @mui/icons-material@^9.6.0 @mui/material-nextjs@^9.6.0 @emotion/react@^11.14.0 @emotion/styled@^11.14.1 @emotion/cache@^11.14.0
npm install -D typescript@~6.0.3 @types/node@^22 @types/react@^19 @types/react-dom@^19 eslint@^9.39.5 eslint-config-next@^16.5.0 prettier@^3.10.2 vitest@^5.1.2
npm audit
```

Expected: `found 0 vulnerabilities`, as in a trial resolution on 2026-12-06. If a high or critical finding has appeared since, move to a patched version within these majors. If none exists, stop and report it.

- [ ] **Step 3: Configure the tooling**

- `.gitignore`: add `node_modules`, `.next`, `next-env.d.ts`, `*.tsbuildinfo`, `.env*`. Keep the old entries for now.
- `tsconfig.json`: Next's standard settings with `strict: true`; exclude `node_modules` and `toucreator-*`.
- `eslint.config.mjs`: `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`, plus `no-console: "warn"`. Ignore `.next`, `next-env.d.ts` and `toucreator-*`. For `components/**`, use `no-restricted-imports` to ban the pattern `**/lib/store`.
- `vitest.config.ts`: node environment, include `lib/**/*.test.ts` and `app/**/*.test.ts`.
- `.prettierrc`: values from Global Constraints. `.prettierignore`: `.next`, `next-env.d.ts`, `package-lock.json`, `docs`, `toucreator-*`.

- [ ] **Step 4: Build the shell**

- `app/layout.tsx` (server component): `lang="en"`, metadata title `Tournament Creator` and description `Manage players, teams and tournaments`. Wrap the body in `AppRouterCacheProvider` from `@mui/material-nextjs/v16-appRouter`, containing `<Container maxWidth="lg">` with `NavTabs` and then `children`.
- `app/globals.css`: only the `body` rule from `toucreator-client/src/index.css`.
- `components/NavTabs.tsx` (client): MUI `Tabs` in a `nav` labelled `Main navigation`, each `Tab` rendered as a Next `Link`. Labels are Players, Teams, Tournaments and a disabled Events Feed with no link. The selected value comes from `usePathname()`, and is `false` when no section matches.
- `app/page.tsx`: `redirect('/players')`.
- Section pages: for now, an `h2`-variant `Typography` with the section name.

- [ ] **Step 5: Verify**

Run: `npm run typecheck && npm run lint && npm run format:check && npm run build`
Expected: all exit 0.

Run `npm start` and check in the browser: `/` lands on `/players`; each tab changes the address and the selected tab; Back works; `/nope` shows a 404 with tabs, none selected; the console has no errors other than the 404 request itself.

- [ ] **Step 6: Commit**

```bash
git add .gitignore .prettierrc .prettierignore package.json package-lock.json tsconfig.json next.config.ts eslint.config.mjs vitest.config.ts app components public
git commit -m "feat: add Next.js app shell"
```

---

### Task 2: Domain types, sample data and store

**Files:**
- Create: `lib/types.ts`, `lib/countries.ts`, `lib/seed.ts`, `lib/store.ts`
- Test: `lib/store.test.ts`

**Interfaces:**
- Produces, in `lib/types.ts`:

```ts
export type TournamentStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'FINISHED';
export interface Player { id: string; firstName: string; lastName: string; nationality: string; age: number }
export interface Team { id: string; name: string; players: Player[]; wins: number; losses: number }
export interface Game { id: string; teams: Team[]; datetime: string; result: number[]; winner: Team | null }
export interface Round { id: string; name: string; games: Game[] }
export interface Tournament { id: string; name: string; startDate: string; endDate: string; status: TournamentStatus; rounds: Round[]; currentRound: string; players: Player[] }
export type PlayerInput = Omit<Player, 'id'>;
export interface TeamInput { name: string; playerIds: string[] }
```

- Produces, in `lib/store.ts`: `listPlayers(): Promise<Player[]>`, `listTeams(): Promise<Team[]>`, `listTournaments(): Promise<Tournament[]>`, `createPlayer(input: PlayerInput): Promise<Player>`, `createTeam(input: TeamInput): Promise<Team>`, `resetStore(): void` (tests only).
- Produces, in `lib/countries.ts`: `countries`, copied unchanged from `toucreator-server/src/model/countryCodes.ts`.

- [ ] **Step 1: Write the failing tests**

```ts
import { beforeEach, expect, test, vi } from 'vitest';
import * as store from './store';

const ada = { firstName: 'Ada', lastName: 'Nowak', nationality: 'PL', age: 30 };

beforeEach(() => store.resetStore());

test('starts with the sample data', async () => {
  expect(await store.listPlayers()).toHaveLength(8);
  expect(await store.listTeams()).toHaveLength(8);
  expect((await store.listTournaments()).map((t) => t.name)).toEqual(['Great Tournament', 'Another Tournament']);
});

test('creates players with unique ids', async () => {
  const first = await store.createPlayer(ada);
  const second = await store.createPlayer(ada);
  expect([first.id, second.id]).toEqual(['9', '10']);
  expect(await store.listPlayers()).toContainEqual({ id: '9', ...ada });
});

test('creates a team from player ids', async () => {
  const player = await store.createPlayer(ada);
  const team = await store.createTeam({ name: 'Team I', playerIds: [player.id] });
  expect(team).toEqual({ id: '9', name: 'Team I', players: [player], wins: 0, losses: 0 });
  expect(await store.listTeams()).toContainEqual(team);
});

test('rejects a team with an unknown player', async () => {
  await expect(store.createTeam({ name: 'Team I', playerIds: ['404'] })).rejects.toThrow('Unknown player: 404');
  expect(await store.listTeams()).toHaveLength(8);
});

test('callers cannot change stored data through results', async () => {
  (await store.listPlayers())[0].firstName = 'Changed';
  expect((await store.listPlayers())[0].firstName).toBe('Jack');
});

test('separately loaded copies of the module share data', async () => {
  await store.createPlayer(ada);
  vi.resetModules();
  const reloaded = await import('./store');
  expect(await reloaded.listPlayers()).toHaveLength(9);
});
```

- [ ] **Step 2: Run the tests to see them fail**

Run: `npm test`
Expected: FAIL, cannot resolve `./store`.

- [ ] **Step 3: Implement the domain files**

- `lib/seed.ts` exports `createSeed(): { players: Player[]; teams: Team[]; tournaments: Tournament[] }`, which builds fresh objects using the values in `toucreator-server/src/mocks/mocks.ts`.
- `lib/store.ts` keeps its state on one `globalThis` key and creates it from `createSeed()` on first use. Return `structuredClone` copies. New IDs are the highest existing numeric ID plus one, as a string.

- [ ] **Step 4: Run the tests to see them pass**

Run: `npm test && npm run typecheck && npm run lint && npm run format:check`
Expected: 6 tests pass; the other commands exit 0.

- [ ] **Step 5: Commit**

```bash
git add lib
git commit -m "feat: add domain types and in-memory store"
```

---

### Task 3: Validation and server functions

**Files:**
- Create: `lib/validation.ts`, `app/actions.ts`
- Test: `lib/validation.test.ts`, `app/actions.test.ts`

**Interfaces:**
- Consumes: the types, `countries` and store functions from Task 2.
- Produces, in `lib/validation.ts`:

```ts
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; message: string };
export function validatePlayer(input: unknown): ValidationResult<PlayerInput>;
export function validateTeam(input: unknown, knownPlayerIds: string[]): ValidationResult<TeamInput>;
```

- Produces, in `lib/types.ts`: `export type ActionResult = { ok: true } | { ok: false; message: string };`
- Produces, in `app/actions.ts` (`'use server'`): `createPlayer(input: unknown): Promise<ActionResult>`, `createTeam(input: unknown): Promise<ActionResult>`.

- [ ] **Step 1: Write the failing validation tests**

```ts
import { expect, test } from 'vitest';
import { validatePlayer, validateTeam } from './validation';

const player = { firstName: ' Ada ', lastName: 'Nowak', nationality: 'PL', age: 30 };
const fail = (message: string) => ({ ok: false, message });

test('accepts a player and trims names', () => {
  expect(validatePlayer(player)).toEqual({ ok: true, value: { ...player, firstName: 'Ada' } });
});

test.each([0, 120])('accepts age %s', (age) => {
  expect(validatePlayer({ ...player, age }).ok).toBe(true);
});

test.each([
  [{ firstName: '  ' }, 'First name is required.'],
  [{ lastName: '' }, 'Last name is required.'],
  [{ age: null }, 'Age must be a whole number from 0 to 120.'],
  [{ age: -1 }, 'Age must be a whole number from 0 to 120.'],
  [{ age: 121 }, 'Age must be a whole number from 0 to 120.'],
  [{ age: 20.5 }, 'Age must be a whole number from 0 to 120.'],
  [{ age: '30' }, 'Age must be a whole number from 0 to 120.'],
  [{ nationality: '' }, 'Choose a nationality.'],
  [{ nationality: 'XX' }, 'Choose a nationality.']
])('rejects player with %j', (change, message) => {
  expect(validatePlayer({ ...player, ...change })).toEqual(fail(message));
});

test('accepts a team, trims its name and removes repeated players', () => {
  expect(validateTeam({ name: ' Team I ', playerIds: ['1', '1', '2'] }, ['1', '2'])).toEqual({ ok: true, value: { name: 'Team I', playerIds: ['1', '2'] } });
});

test.each([
  [{ name: ' ', playerIds: ['1'] }, 'Team name is required.'],
  [{ name: 'Team I', playerIds: [] }, 'Choose at least one player.'],
  [{ name: 'Team I', playerIds: '1' }, 'Choose at least one player.'],
  [{ name: 'Team I', playerIds: ['404'] }, 'One of the chosen players no longer exists.']
])('rejects team %j', (input, message) => {
  expect(validateTeam(input, ['1'])).toEqual(fail(message));
});

test.each([null, undefined, 'text', 5, []])('handles malformed input %j', (input) => {
  expect(validatePlayer(input)).toEqual(fail('First name is required.'));
  expect(validateTeam(input, ['1'])).toEqual(fail('Team name is required.'));
});
```

- [ ] **Step 2: Write the failing action tests**

```ts
import { beforeEach, expect, test, vi } from 'vitest';
import { revalidatePath } from 'next/cache';
import { createPlayer, createTeam } from './actions';
import { listPlayers, listTeams, resetStore } from '../lib/store';

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }));

beforeEach(() => {
  resetStore();
  vi.clearAllMocks();
});

test('createPlayer saves and refreshes players and teams', async () => {
  expect(await createPlayer({ firstName: 'Ada', lastName: 'Nowak', nationality: 'PL', age: 30 })).toEqual({ ok: true });
  expect(await listPlayers()).toHaveLength(9);
  expect(vi.mocked(revalidatePath).mock.calls).toEqual([['/players'], ['/teams']]);
});

test('createTeam saves and refreshes teams', async () => {
  expect(await createTeam({ name: 'Team I', playerIds: ['1'] })).toEqual({ ok: true });
  expect(await listTeams()).toHaveLength(9);
  expect(vi.mocked(revalidatePath).mock.calls).toEqual([['/teams']]);
});

test('invalid input saves nothing', async () => {
  expect(await createPlayer(null)).toEqual({ ok: false, message: 'First name is required.' });
  expect(await createTeam({ name: 'Team I', playerIds: ['404'] })).toEqual({ ok: false, message: 'One of the chosen players no longer exists.' });
  expect(await listPlayers()).toHaveLength(8);
  expect(await listTeams()).toHaveLength(8);
  expect(revalidatePath).not.toHaveBeenCalled();
});
```

- [ ] **Step 3: Run the tests to see them fail**

Run: `npm test`
Expected: both new files FAIL on missing modules; the store tests pass.

- [ ] **Step 4: Implement `lib/validation.ts` and `app/actions.ts`**

Check fields in this order and return the first failure: first name, last name, age, nationality; then for teams, name and players. Compare nationality with `alpha_2_code`.

- [ ] **Step 5: Run the checks**

Run: `npm test && npm run typecheck && npm run lint && npm run format:check`
Expected: all pass.

- [ ] **Step 6: Commit**

```bash
git add lib app/actions.ts app/actions.test.ts
git commit -m "feat: add validated create actions"
```

---

### Task 4: Players section

**Files:**
- Create: `components/players/PlayersPanel.tsx`, `PlayersTable.tsx`, `CreatePlayerModal.tsx` (same folder)
- Modify: `app/players/page.tsx`
- Port from: `toucreator-client/src/components/players/`

**Interfaces:**
- Consumes: `listPlayers`, the `createPlayer` action, `countries`, `Player`.
- Produces: `PlayersPanel({ players }: { players: Player[] })`, `PlayersTable({ players }: { players: Player[] })`, `CreatePlayerModal({ open, onClose }: { open: boolean; onClose: () => void })`.

- [ ] **Step 1: Port the panel and table**

- The page sets `export const dynamic = 'force-dynamic'`, awaits `listPlayers()` and renders `PlayersPanel`. All three components are client components.
- Keep the table's columns, selection and paging (5, 10, 25). Drop the commented-out filters, filter state and loading backdrop.
- The toolbar's Edit and Delete buttons are `disabled`. Wrap each in a `span` so its tooltip still works.
- Labels: `select all players` for the header checkbox; each row's checkbox is labelled `select <first name> <last name>`.
- Replace props that MUI 9 removed, such as `inputProps`, with their `slotProps` equivalents.

- [ ] **Step 2: Port the dialog**

- Hold age as a string, initially `'18'`. Submit `age: ageText.trim() === '' ? null : Number(ageText)`.
- Use a `form` with `noValidate`, so Enter submits and the server's messages are shown. Give every field a unique `id`.
- While saving, disable the submit button.
- On `{ ok: false }`, show `message` in an MUI `Alert` with severity `error`. If the call throws, show `Could not save. Please try again.` In both cases the dialog stays open with its input.
- On success, reset the fields and error, then call `onClose`.

- [ ] **Step 3: Verify**

Run: `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`
Expected: all exit 0, and the build output marks `/players` as dynamic.

With `npm start`, check in the browser:
- Eight players are listed, and paging and selection work.
- Creating Ada Nowak, Polish, 30 closes the dialog and shows nine players without a reload. Reopening the dialog shows an empty form.
- A blank age shows `Age must be a whole number from 0 to 120.` and keeps the other fields.
- With the server stopped, submitting shows `Could not save. Please try again.` and keeps the input.
- The console has no errors apart from the failed request in the previous check.

- [ ] **Step 4: Commit**

```bash
git add app/players components/players
git commit -m "feat: port players section"
```

---

### Task 5: Teams section

**Files:**
- Create: `components/teams/TeamsPanel.tsx`, `TeamCard.tsx`, `CreateTeamModal.tsx` (same folder)
- Modify: `app/teams/page.tsx`
- Port from: `toucreator-client/src/components/teams/`

**Interfaces:**
- Consumes: `listTeams`, `listPlayers`, the `createTeam` action, `Team`, `Player`.
- Produces: `TeamsPanel({ teams, players }: { teams: Team[]; players: Player[] })`, `TeamCard({ team }: { team: Team })`, `CreateTeamModal({ open, onClose, players }: { open: boolean; onClose: () => void; players: Player[] })`.

- [ ] **Step 1: Port the panel and card**

- The page sets `export const dynamic = 'force-dynamic'` and passes both lists to `TeamsPanel`.
- Keep the three-column grid, using MUI 9's `size={4}`. Key cards by team ID and players by player ID.
- The card menu's Edit and Delete items are `disabled`. Label the menu button `options for <team name>`.

- [ ] **Step 2: Port the dialog**

- The title is `Create new team`; remove the extra `New new team` heading.
- The multi-select lists `players` as `<first name> <last name>`, with player ID as the value. Its outlined label is `Players`.
- Submit `{ name, playerIds }`. Form, saving, error and reset behaviour:
  - a `form` with `noValidate`, and submit disabled while saving;
  - an error `Alert` showing the returned message, or `Could not save. Please try again.` if the call throws, with the input kept;
  - on success, reset and call `onClose`.

- [ ] **Step 3: Verify**

Run: `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`
Expected: all exit 0, and `/teams` is dynamic.

With `npm start`, check in the browser:
- Eight teams are listed.
- Visit `/teams`, go to `/players` by tab, create a player, and return by tab. The new player can be selected without a reload.
- Creating a team with that player shows a ninth card containing them.
- Submitting without players shows `Choose at least one player.` and keeps the name.
- With the server stopped, submitting shows `Could not save. Please try again.` and keeps the input.

- [ ] **Step 4: Commit**

```bash
git add app/teams components/teams
git commit -m "feat: port teams section"
```

---

### Task 6: Tournaments section and bracket

**Files:**
- Create: `components/tournaments/TournamentsPanel.tsx`, `TournamentCard.tsx`, `TournamentStatusLabel.tsx`, `Bracket.tsx`, `sampleBracket.ts` (same folder)
- Modify: `app/tournaments/page.tsx`
- Port from: `toucreator-client/src/components/tournaments/` and `ROUNDS_MOCK` in `toucreator-client/src/model/mocks.ts`

**Interfaces:**
- Consumes: `listTournaments`, `Tournament`, `TournamentStatus`.
- Produces, in `Bracket.tsx`:

```ts
export interface BracketMatch { teams: { name: string; score: number }[] }
export interface BracketRound { title: string; matches: BracketMatch[] }
export default function Bracket({ rounds }: { rounds: BracketRound[] }): React.ReactElement;
```

- Produces: `sampleBracket: BracketRound[]`, `TournamentsPanel({ tournaments }: { tournaments: Tournament[] })`, `TournamentCard({ tournament }: { tournament: Tournament })`, `TournamentStatusLabel({ status }: { status: TournamentStatus })`.

- [ ] **Step 1: Build the bracket**

- `sampleBracket` has Round 1 with four matches (empty, The Leons 2, empty, The Leons 2), then Round 2 with two matches and Round 3 with one, each The Leons 2 against Kitties 6. Omit the old generated dates.
- `Bracket` shows one column per round, with the title above and matches spaced evenly down the column. Each match is an outlined `Paper` with exactly two rows of name and score; a missing team shows `No team`. The bracket scrolls sideways when it is too wide.

- [ ] **Step 2: Port the panel, card and status label**

- The page sets `export const dynamic = 'force-dynamic'`. Key cards by tournament ID.
- The panel's Create button is `disabled`. In the card, Edit and Delete are `disabled`.
- Only `IN_PROGRESS` tournaments show the actions row, as today. "Next round" reveals one more round and is disabled once all three are shown.
- Show dates as `startDate.slice(0, 10)`, which is the UTC date.
- Status chips: `Not Started` (primary), `In Progress` (success), `Finished` (info).

- [ ] **Step 3: Verify**

Run: `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`
Expected: all exit 0, and `/tournaments` is dynamic.

With `npm start`, check in the browser:
- Great Tournament shows `from: 2022-12-01 to: 2022-12-31` and In Progress. Another Tournament shows `from: 2023-01-01 to: 2023-01-31` and Not Started.
- Expanding the first shows Round 1 with empty slots marked. Two clicks on "Next round" reveal all rounds and disable the button.
- The console has no errors.

- [ ] **Step 4: Commit**

```bash
git add app/tournaments components/tournaments
git commit -m "feat: port tournaments section with own bracket"
```

---

### Task 7: Remove the old apps and verify the result

**Files:**
- Delete: `toucreator-client/`, `toucreator-server/`
- Modify: `README.MD`, `.gitignore`, `tsconfig.json`, `eslint.config.mjs`, `.prettierignore`

- [ ] **Step 1: Compare with the old source**

Go through each file in `toucreator-client/src/components/` and confirm that its visible behaviour is in the new app or listed as changed or removed in the spec. Fix any gap before deleting.

- [ ] **Step 2: Delete the old apps**

Run: `git rm -r toucreator-client toucreator-server`

Then list what remains in those directories. If it is only ignored `node_modules` or `build` output, delete it; if there is anything else, ask the owner. Remove the `toucreator-*` entries from the config files listed above.

- [ ] **Step 3: Write the README**

Cover: what the app does; Node 22.12 or later; `npm install` and `npm run dev`; the other scripts; the folder layout and the rule that only `app/` uses the store; what isn't built yet (the spec's non-goals). State that data resets on restart, that hosting on serverless or several instances needs a database first, and that there is no login, so access control is needed before public hosting. List any remaining low or moderate audit findings with their cause.

- [ ] **Step 4: Verify from a clean install**

```bash
npm ci
npm audit
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
git grep -niE "apollo|graphql|react-scripts|torunament|toucreator" -- . ":!docs"
```

Expected: no high or critical findings; all checks exit 0; `git grep` prints nothing. An optional peer dependency named in `package-lock.json` is acceptable if the package isn't installed.

With `npm start`, repeat the browser checks from Tasks 1, 4, 5 and 6 in one session.

- [ ] **Step 5: Commit**

```bash
git add -A
git status --short
git commit -m "refactor: remove separate client and server apps"
```

Before committing, confirm that the status lists only the intended deletions and edits. GitHub's alerts for the old lockfiles close only after this branch is merged into `master` and pushed, which is the owner's decision.
