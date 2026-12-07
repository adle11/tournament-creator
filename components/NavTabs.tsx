'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

const sections = [
  { href: '/players', label: 'Players' },
  { href: '/teams', label: 'Teams' },
  { href: '/tournaments', label: 'Tournaments' }
];

export default function NavTabs() {
  const pathname = usePathname();
  const current = sections.find(({ href }) => pathname === href);

  return (
    <Box component="nav" aria-label="Main navigation" sx={{ borderBottom: 1, borderColor: 'divider' }}>
      <Tabs value={current?.href ?? false} aria-label="Sections">
        {sections.map(({ href, label }) => (
          <Tab key={href} component={Link} href={href} value={href} label={label} />
        ))}
        <Tab value="events" label="Events Feed" disabled />
      </Tabs>
    </Box>
  );
}
