'use client';

import { useId, useState } from 'react';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import type { Team } from '../../lib/types';

export default function TeamCard({ team }: { team: Team }) {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const buttonId = useId();

  return (
    <Card sx={{ maxWidth: 345 }}>
      <CardHeader
        title={team.name}
        action={
          <IconButton id={buttonId} aria-label={`options for ${team.name}`} aria-haspopup="menu" onClick={(event) => setAnchorEl(event.currentTarget)}>
            <MoreVertIcon />
          </IconButton>
        }
      />
      {/* Editing and deleting aren't built yet. */}
      <Menu anchorEl={anchorEl} open={anchorEl !== null} onClose={() => setAnchorEl(null)} slotProps={{ list: { 'aria-labelledby': buttonId } }}>
        <MenuItem disabled>Edit</MenuItem>
        <MenuItem disabled>Delete</MenuItem>
      </Menu>
      <CardContent>
        <List sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
          {team.players.map((player) => (
            <ListItem key={player.id}>
              <ListItemAvatar>
                <Avatar>
                  <AccountCircleIcon />
                </Avatar>
              </ListItemAvatar>
              <ListItemText primary={`${player.lastName}, ${player.firstName}`} secondary={`Age: ${player.age}`} />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}
