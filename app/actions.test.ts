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
