'use client';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export interface BracketMatch {
  /** Up to two teams; missing ones are shown as empty slots. */
  teams: { name: string; score: number }[];
}

export interface BracketRound {
  title: string;
  matches: BracketMatch[];
}

function Match({ match }: { match: BracketMatch }) {
  return (
    <Paper variant="outlined" sx={{ px: 2, py: 1 }}>
      {[0, 1].map((slot) => {
        const team = match.teams[slot];
        return (
          <Stack key={slot} direction="row" sx={{ justifyContent: 'space-between' }}>
            <Typography variant="body2" color={team ? 'textPrimary' : 'textSecondary'}>
              {team?.name ?? 'No team'}
            </Typography>
            <Typography variant="body2">{team?.score}</Typography>
          </Stack>
        );
      })}
    </Paper>
  );
}

export default function Bracket({ rounds }: { rounds: BracketRound[] }) {
  return (
    <Stack direction="row" spacing={4} sx={{ overflowX: 'auto' }}>
      {rounds.map((round) => (
        <Box key={round.title} sx={{ display: 'flex', flexDirection: 'column', flex: '0 0 220px' }}>
          <Typography variant="subtitle1" component="h2" align="center" gutterBottom>
            {round.title}
          </Typography>
          <Stack spacing={2} sx={{ flexGrow: 1, justifyContent: 'space-around' }}>
            {round.matches.map((match, index) => (
              <Match key={index} match={match} />
            ))}
          </Stack>
        </Box>
      ))}
    </Stack>
  );
}
