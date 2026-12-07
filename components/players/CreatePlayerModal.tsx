'use client';

import { useState, type FormEvent } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { createPlayer } from '../../app/actions';
import { countries } from '../../lib/countries';
import { useSave } from '../useSave';

const emptyForm = { firstName: '', lastName: '', age: '18', nationality: '' };

interface CreatePlayerModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreatePlayerModal({ open, onClose }: CreatePlayerModalProps) {
  const [form, setForm] = useState(emptyForm);
  const { saving, error, save, clearError } = useSave();

  const setField = (field: keyof typeof emptyForm, value: string) => setForm((previous) => ({ ...previous, [field]: value }));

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
    // Number('') is 0, so a blank age is sent as null for the server to reject.
    const age = form.age.trim() === '' ? null : Number(form.age);
    if (await save(() => createPlayer({ ...form, age }))) {
      setForm(emptyForm);
      onClose();
    }
  };

  return (
    <Dialog onClose={handleClose} open={open} aria-labelledby="create-player-title">
      <DialogTitle id="create-player-title">Create new player</DialogTitle>
      <Box component="form" noValidate autoComplete="off" onSubmit={handleSubmit} sx={{ p: 3 }}>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            required
            id="player-first-name"
            label="First Name"
            value={form.firstName}
            onChange={(event) => setField('firstName', event.target.value)}
          />
          <TextField required id="player-last-name" label="Last Name" value={form.lastName} onChange={(event) => setField('lastName', event.target.value)} />
          <TextField required id="player-age" label="Age" type="number" value={form.age} onChange={(event) => setField('age', event.target.value)} />
          <FormControl required>
            <InputLabel id="player-nationality-label">Nationality</InputLabel>
            <Select
              labelId="player-nationality-label"
              id="player-nationality"
              label="Nationality"
              value={form.nationality}
              onChange={(event) => setField('nationality', event.target.value)}
            >
              {countries.map((country) => (
                <MenuItem key={country.alpha_2_code} value={country.alpha_2_code}>
                  {country.nationality}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <Button type="submit" variant="contained" disabled={saving}>
            Create New Player
          </Button>
          <Button variant="text" onClick={handleClose} disabled={saving}>
            Cancel
          </Button>
        </Stack>
      </Box>
    </Dialog>
  );
}
