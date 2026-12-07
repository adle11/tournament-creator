import { createSeed, type StoreData } from './seed';
import type { Player, PlayerInput, Team, TeamInput, Tournament } from './types';

// Data is kept in memory and resets when the server restarts. It lives on globalThis because
// Next.js can load this module more than once (per server bundle, and on every development reload).
// The functions are async so that a database can replace the internals without changing callers.
const globalStore = globalThis as typeof globalThis & { __tournamentCreatorStore?: StoreData };

function data(): StoreData {
  return (globalStore.__tournamentCreatorStore ??= createSeed());
}

function nextId(items: { id: string }[]): string {
  return String(Math.max(0, ...items.map(({ id }) => Number(id))) + 1);
}

export async function listPlayers(): Promise<Player[]> {
  return structuredClone(data().players);
}

export async function listTeams(): Promise<Team[]> {
  return structuredClone(data().teams);
}

export async function listTournaments(): Promise<Tournament[]> {
  return structuredClone(data().tournaments);
}

export async function createPlayer(input: PlayerInput): Promise<Player> {
  const { players } = data();
  const player: Player = { id: nextId(players), ...input };
  players.push(player);
  return structuredClone(player);
}

export async function createTeam({ name, playerIds }: TeamInput): Promise<Team> {
  const { players, teams } = data();
  const members = playerIds.map((id) => {
    const player = players.find((candidate) => candidate.id === id);
    if (!player) {
      throw new Error(`Unknown player: ${id}`);
    }
    return player;
  });
  const team: Team = { id: nextId(teams), name, players: members, wins: 0, losses: 0 };
  teams.push(team);
  return structuredClone(team);
}

/** Restores the sample data. Only for tests. */
export function resetStore(): void {
  delete globalStore.__tournamentCreatorStore;
}
