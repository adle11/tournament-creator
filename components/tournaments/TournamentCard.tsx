'use client';

import { useState } from 'react';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import type { Tournament } from '../../lib/types';
import Bracket from './Bracket';
import { sampleBracket } from './sampleBracket';
import TournamentStatusLabel from './TournamentStatusLabel';

// The UTC date, so that the server and the browser always show the same one.
const formatDate = (isoDate: string) => isoDate.slice(0, 10);

export default function TournamentCard({ tournament }: { tournament: Tournament }) {
  const [expanded, setExpanded] = useState(false);
  const [visibleRounds, setVisibleRounds] = useState(1);

  return (
    <Card>
      <CardHeader
        title={tournament.name}
        subheader={`from: ${formatDate(tournament.startDate)} to: ${formatDate(tournament.endDate)}`}
        action={<TournamentStatusLabel status={tournament.status} />}
      />
      {tournament.status === 'IN_PROGRESS' && (
        <CardActions>
          <IconButton
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            aria-label={`show bracket for ${tournament.name}`}
            sx={{
              ml: 'auto',
              transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: (theme) => theme.transitions.create('transform', { duration: theme.transitions.duration.shortest })
            }}
          >
            <ExpandMoreIcon />
          </IconButton>
          <Button size="small" variant="outlined" disabled={visibleRounds >= sampleBracket.length} onClick={() => setVisibleRounds((count) => count + 1)}>
            Next round
          </Button>
          {/* Editing and deleting aren't built yet. */}
          <Button size="small" variant="contained" disabled>
            Edit
          </Button>
          <Button size="small" variant="contained" color="error" disabled>
            Delete
          </Button>
        </CardActions>
      )}
      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <CardContent>
          <Bracket rounds={sampleBracket.slice(0, visibleRounds)} />
        </CardContent>
      </Collapse>
    </Card>
  );
}
