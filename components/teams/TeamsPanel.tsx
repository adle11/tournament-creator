'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import type { Player, Team } from '../../lib/types';
import SectionHeader from '../SectionHeader';
import CreateTeamModal from './CreateTeamModal';
import TeamCard from './TeamCard';

export default function TeamsPanel({ teams, players }: { teams: Team[]; players: Player[] }) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={2}>
        <SectionHeader title="Teams" createLabel="Create team" onCreate={() => setCreateOpen(true)} />
        <Grid container spacing={2}>
          {teams.map((team) => (
            <Grid key={team.id} size={4}>
              <TeamCard team={team} />
            </Grid>
          ))}
        </Grid>
      </Stack>
      <CreateTeamModal open={createOpen} onClose={() => setCreateOpen(false)} players={players} />
    </Box>
  );
}
