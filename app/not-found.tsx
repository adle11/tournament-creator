import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function NotFound() {
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h2" component="h1" gutterBottom>
        Page not found
      </Typography>
      <Typography>There is nothing at this address. Use the tabs above to find your way back.</Typography>
    </Box>
  );
}
