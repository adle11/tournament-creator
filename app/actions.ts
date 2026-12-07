'use server';

import { revalidatePath } from 'next/cache';
import * as store from '../lib/store';
import type { ActionResult } from '../lib/types';
import { validatePlayer, validateTeam } from '../lib/validation';

export async function createPlayer(input: unknown): Promise<ActionResult> {
  const result = validatePlayer(input);
  if (!result.ok) {
    return result;
  }
  await store.createPlayer(result.value);
  revalidatePath('/players');
  revalidatePath('/teams');
  return { ok: true };
}

export async function createTeam(input: unknown): Promise<ActionResult> {
  const players = await store.listPlayers();
  const result = validateTeam(
    input,
    players.map((player) => player.id)
  );
  if (!result.ok) {
    return result;
  }
  await store.createTeam(result.value);
  revalidatePath('/teams');
  return { ok: true };
}
