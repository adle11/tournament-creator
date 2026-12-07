export type TournamentStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'FINISHED';

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  /** Two-letter country code, as in `alpha_2_code` in the country list. */
  nationality: string;
  age: number;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  wins: number;
  losses: number;
}

export interface Game {
  id: string;
  teams: Team[];
  datetime: string;
  result: number[];
  winner: Team | null;
}

export interface Round {
  id: string;
  name: string;
  games: Game[];
}

export interface Tournament {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: TournamentStatus;
  rounds: Round[];
  currentRound: string;
  players: Player[];
}

export type PlayerInput = Omit<Player, 'id'>;

export interface TeamInput {
  name: string;
  playerIds: string[];
}

export type ActionResult = { ok: true } | { ok: false; message: string };
