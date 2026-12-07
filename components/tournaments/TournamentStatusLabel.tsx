import Chip, { type ChipProps } from '@mui/material/Chip';
import type { TournamentStatus } from '../../lib/types';

const chips: Record<TournamentStatus, Pick<ChipProps, 'label' | 'color'>> = {
  NOT_STARTED: { label: 'Not Started', color: 'primary' },
  IN_PROGRESS: { label: 'In Progress', color: 'success' },
  FINISHED: { label: 'Finished', color: 'info' }
};

export default function TournamentStatusLabel({ status }: { status: TournamentStatus }) {
  return <Chip {...chips[status]} />;
}
