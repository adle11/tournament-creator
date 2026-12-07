import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import type { Tournament } from '../../lib/types';
import SectionHeader from '../SectionHeader';
import TournamentCard from './TournamentCard';

export default function TournamentsPanel({ tournaments }: { tournaments: Tournament[] }) {
  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={2}>
        <SectionHeader title="Tournaments" createLabel="Create tournament" />
        {tournaments.map((tournament) => (
          <TournamentCard key={tournament.id} tournament={tournament} />
        ))}
      </Stack>
    </Box>
  );
}
