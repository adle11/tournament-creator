import { countries } from './countries';
import type { PlayerInput, TeamInput } from './types';

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; message: string };

const MAX_AGE = 120;
const countryCodes = new Set(countries.map((country) => country.alpha_2_code));

function fail(message: string): { ok: false; message: string } {
  return { ok: false, message };
}

// Server functions can be called with anything, so treat the input as untrusted.
function fieldsOf(input: unknown): Record<string, unknown> {
  return typeof input === 'object' && input !== null ? (input as Record<string, unknown>) : {};
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function validatePlayer(input: unknown): ValidationResult<PlayerInput> {
  const fields = fieldsOf(input);
  const firstName = trimmed(fields.firstName);
  const lastName = trimmed(fields.lastName);
  const { age, nationality } = fields;

  if (!firstName) {
    return fail('First name is required.');
  }
  if (!lastName) {
    return fail('Last name is required.');
  }
  if (typeof age !== 'number' || !Number.isInteger(age) || age < 0 || age > MAX_AGE) {
    return fail(`Age must be a whole number from 0 to ${MAX_AGE}.`);
  }
  if (typeof nationality !== 'string' || !countryCodes.has(nationality)) {
    return fail('Choose a nationality.');
  }
  return { ok: true, value: { firstName, lastName, nationality, age } };
}

export function validateTeam(input: unknown, knownPlayerIds: string[]): ValidationResult<TeamInput> {
  const fields = fieldsOf(input);
  const name = trimmed(fields.name);

  if (!name) {
    return fail('Team name is required.');
  }
  if (!Array.isArray(fields.playerIds) || fields.playerIds.length === 0) {
    return fail('Choose at least one player.');
  }
  const playerIds = [...new Set<string>(fields.playerIds)];
  if (!playerIds.every((id) => knownPlayerIds.includes(id))) {
    return fail('One of the chosen players no longer exists.');
  }
  return { ok: true, value: { name, playerIds } };
}
