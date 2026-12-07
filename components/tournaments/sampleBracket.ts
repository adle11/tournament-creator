import type { BracketMatch, BracketRound } from './Bracket';

const leons = { name: 'The Leons', score: 2 };
const kitties = { name: 'Kitties', score: 6 };

const empty: BracketMatch = { teams: [] };
const leonsOnly: BracketMatch = { teams: [leons] };
const fullMatch: BracketMatch = { teams: [leons, kitties] };

/** Placeholder shown for every tournament until brackets are built from real results. */
export const sampleBracket: BracketRound[] = [
  { title: 'Round 1', matches: [empty, leonsOnly, empty, leonsOnly] },
  { title: 'Round 2', matches: [fullMatch, fullMatch] },
  { title: 'Round 3', matches: [fullMatch] }
];
