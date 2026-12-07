'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { Player } from '../../lib/types';
import SectionHeader from '../SectionHeader';
import CreatePlayerModal from './CreatePlayerModal';
import PlayersTable from './PlayersTable';

export default function PlayersPanel({ players }: { players: Player[] }) {
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={2}>
        <SectionHeader title="Players" createLabel="Create player" onCreate={() => setCreateOpen(true)} />
        <PlayersTable players={players} />
      </Stack>
      <CreatePlayerModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </Box>
  );
}
