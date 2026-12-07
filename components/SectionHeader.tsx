'use client';

import AddIcon from '@mui/icons-material/Add';
import Fab from '@mui/material/Fab';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface SectionHeaderProps {
  title: string;
  createLabel: string;
  /** Leave out while creating isn't available; the button is then disabled. */
  onCreate?: () => void;
}

export default function SectionHeader({ title, createLabel, onCreate }: SectionHeaderProps) {
  return (
    <Stack direction="row" spacing={2} useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
      <Typography variant="h2" component="h1">
        {title}
      </Typography>
      <Fab variant="extended" color="primary" size="medium" aria-label={createLabel} disabled={!onCreate} onClick={onCreate} sx={{ flexShrink: 0 }}>
        <AddIcon /> Create
      </Fab>
    </Stack>
  );
}
