import type { Player, Round, Team, Tournament } from './types';

export interface StoreData {
  players: Player[];
  teams: Team[];
  tournaments: Tournament[];
}

export function createSeed(): StoreData {
  const players: Player[] = [
    { id: '1', firstName: 'Jack', lastName: 'Daniels', nationality: 'US', age: 50 },
    { id: '2', firstName: 'Jim', lastName: 'Beam', nationality: 'US', age: 48 },
    { id: '3', firstName: 'Johnny', lastName: 'Walker', nationality: 'US', age: 46 },
    { id: '4', firstName: 'John', lastName: 'Jameson', nationality: 'US', age: 30 },
    { id: '5', firstName: 'Pan', lastName: 'Tadeusz', nationality: 'PL', age: 80 },
    { id: '6', firstName: 'Jacek', lastName: 'Soplica', nationality: 'PL', age: 35 },
    { id: '7', firstName: 'Józef', lastName: 'Baczewski', nationality: 'PL', age: 30 },
    { id: '8', firstName: 'Fryderyk', lastName: 'Chopin', nationality: 'PL', age: 60 }
  ];

  const teams: Team[] = players.map((player, index) => ({
    id: player.id,
    name: `Team ${'ABCDEFGH'[index]}`,
    players: [player],
    wins: 0,
    losses: 0
  }));

  const rounds: Round[] = [
    {
      id: '1',
      name: 'Round 1',
      games: [
        { id: '1', datetime: '', teams: [], result: [0, 0], winner: null },
        { id: '2', datetime: '', teams: [], result: [0, 0], winner: null }
      ]
    },
    { id: '2', name: 'Round 2', games: [] }
  ];

  const tournaments: Tournament[] = [
    {
      id: '1',
      name: 'Great Tournament',
      startDate: '2022-12-01T00:00:00.000Z',
      endDate: '2022-12-31T00:00:00.000Z',
      status: 'IN_PROGRESS',
      currentRound: '1',
      rounds,
      players: [...players]
    },
    {
      id: '2',
      name: 'Another Tournament',
      startDate: '2023-01-01T00:00:00.000Z',
      endDate: '2023-01-31T00:00:00.000Z',
      status: 'NOT_STARTED',
      currentRound: '1',
      rounds: structuredClone(rounds),
      players: [...players]
    }
  ];

  return { players, teams, tournaments };
}
