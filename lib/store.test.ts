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
