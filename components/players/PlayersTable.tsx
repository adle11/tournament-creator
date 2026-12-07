'use client';

import { useState } from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import { alpha } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import type { Player } from '../../lib/types';

const columns: readonly { field: keyof Player; label: string }[] = [
  { field: 'id', label: 'ID' },
  { field: 'firstName', label: 'First Name' },
  { field: 'lastName', label: 'Last Name' },
  { field: 'nationality', label: 'Nationality' },
  { field: 'age', label: 'Age' }
];

const ROW_HEIGHT = 53;

function SelectionToolbar({ selectedCount }: { selectedCount: number }) {
  return (
    <Toolbar
      sx={[
        { pl: { sm: 2 }, pr: { xs: 1, sm: 1 } },
        selectedCount > 0 && { bgcolor: (theme) => alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity) }
      ]}
    >
      {selectedCount > 0 && (
        <Typography sx={{ flex: '1 1 100%' }} color="inherit" variant="subtitle1" component="div">
          {selectedCount} selected
        </Typography>
      )}
      {/* Editing and deleting aren't built yet. The spans let the tooltips work on disabled buttons. */}
      {selectedCount === 1 && (
        <Tooltip title="Edit">
          <span>
            <IconButton disabled aria-label="Edit">
              <EditIcon />
            </IconButton>
          </span>
        </Tooltip>
      )}
      {selectedCount > 0 && (
        <Tooltip title="Delete">
          <span>
            <IconButton disabled aria-label="Delete">
              <DeleteIcon />
            </IconButton>
          </span>
        </Tooltip>
      )}
    </Toolbar>
  );
}

export default function PlayersTable({ players }: { players: Player[] }) {
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const toggle = (id: string) => setSelected((previous) => (previous.includes(id) ? previous.filter((other) => other !== id) : [...previous, id]));

  const visiblePlayers = players.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
  // Avoid a layout jump on a last page that isn't full.
  const emptyRows = page > 0 ? rowsPerPage - visiblePlayers.length : 0;

  return (
    <Paper sx={{ width: '100%', mb: 2 }}>
      <SelectionToolbar selectedCount={selected.length} />
      <TableContainer>
        <Table sx={{ minWidth: 750 }} aria-label="Players">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  color="primary"
                  indeterminate={selected.length > 0 && selected.length < players.length}
                  checked={players.length > 0 && selected.length === players.length}
                  onChange={(event) => setSelected(event.target.checked ? players.map((player) => player.id) : [])}
                  slotProps={{ input: { 'aria-label': 'select all players' } }}
                />
              </TableCell>
              {columns.map(({ field, label }) => (
                <TableCell key={field} align="center">
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visiblePlayers.map((player) => {
              const isSelected = selected.includes(player.id);
              return (
                <TableRow hover key={player.id} selected={isSelected} onClick={() => toggle(player.id)}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      color="primary"
                      checked={isSelected}
                      onClick={(event) => event.stopPropagation()}
                      onChange={() => toggle(player.id)}
                      slotProps={{ input: { 'aria-label': `select ${player.firstName} ${player.lastName}` } }}
                    />
                  </TableCell>
                  {columns.map(({ field }) => (
                    <TableCell key={field} align="center">
                      {player[field]}
                    </TableCell>
                  ))}
                </TableRow>
              );
            })}
            {emptyRows > 0 && (
              <TableRow style={{ height: ROW_HEIGHT * emptyRows }}>
                <TableCell colSpan={columns.length + 1} />
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={players.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={(_event, newPage) => setPage(newPage)}
        onRowsPerPageChange={(event) => {
          setRowsPerPage(Number(event.target.value));
          setPage(0);
        }}
      />
    </Paper>
  );
}
