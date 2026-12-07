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
  expect(validateTeam({ name: ' Team I ', playerIds: ['1', '1', '2'] }, ['1', '2'])).toEqual({
    ok: true,
    value: { name: 'Team I', playerIds: ['1', '2'] }
  });
});

test.each([
  [{ name: ' ', playerIds: ['1'] }, 'Team name is required.'],
  [{ name: 'Team I', playerIds: [] }, 'Choose at least one player.'],
  [{ name: 'Team I', playerIds: '1' }, 'Choose at least one player.'],
  [{ name: 'Team I', playerIds: ['404'] }, 'One of the chosen players no longer exists.']
])('rejects team %j', (input, message) => {
  expect(validateTeam(input, ['1'])).toEqual(fail(message));
});

test.each([[null], [undefined], ['text'], [5], [[]]])('handles malformed input %j', (input) => {
  expect(validatePlayer(input)).toEqual(fail('First name is required.'));
  expect(validateTeam(input, ['1'])).toEqual(fail('Team name is required.'));
});
