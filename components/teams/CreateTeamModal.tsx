'use client';

import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { createTeam } from '../../app/actions';
import type { Player } from '../../lib/types';
import { useSave } from '../useSave';

const fullName = (player: Player) => `${player.firstName} ${player.lastName}`;

interface CreateTeamModalProps {
  open: boolean;
  onClose: () => void;
  players: Player[];
}

export default function CreateTeamModal({ open, onClose, players }: CreateTeamModalProps) {
  const [name, setName] = useState('');
  const [playerIds, setPlayerIds] = useState<string[]>([]);
  const { saving, error, save, clearError } = useSave();

  const handleClose = () => {
    // Closing can't cancel a save, and its result would then affect a reopened form.
    if (saving) {
      return;
    }
    clearError();
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (await save(() => createTeam({ name, playerIds }))) {
      setName('');
      setPlayerIds([]);
      onClose();
    }
  };

  return (
    <Dialog onClose={handleClose} open={open} aria-labelledby="create-team-title">
      <DialogTitle id="create-team-title">Create new team</DialogTitle>
      <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField required id="team-name" label="Team Name" value={name} onChange={(event) => setName(event.target.value)} />
          <FormControl required>
            <InputLabel id="team-players-label">Players</InputLabel>
            <Select
              labelId="team-players-label"
              id="team-players"
              label="Players"
              multiple
              value={playerIds}
              onChange={({ target: { value } }) => setPlayerIds(typeof value === 'string' ? value.split(',') : value)}
              renderValue={(selected) =>
                players
                  .filter((player) => selected.includes(player.id))
                  .map(fullName)
                  .join(', ')
              }
            >
              {players.map((player) => (
                <MenuItem key={player.id} value={player.id}>
                  <Checkbox checked={playerIds.includes(player.id)} />
                  <ListItemText primary={fullName(player)} />
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button type="submit" variant="contained" disabled={saving}>
            Create New Team
          </Button>
          <Button variant="text" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
        </Stack>
      </Box>
    </Dialog>
  );
}
