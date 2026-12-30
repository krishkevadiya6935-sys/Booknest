import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import SearchOffIcon from '@mui/icons-material/SearchOff';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 2 }}>
      <SearchOffIcon color="primary" sx={{ fontSize: 80, mb: 1 }} />
      <Typography variant="h3" fontWeight={700}>404</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>The page you are looking for does not exist.</Typography>
      <Button variant="contained" onClick={() => navigate('/')}>Go Home</Button>
    </Box>
  );
}
