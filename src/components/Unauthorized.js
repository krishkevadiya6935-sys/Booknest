import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import LockIcon from '@mui/icons-material/Lock';

export default function Unauthorized() {
  const navigate = useNavigate();
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 2 }}>
      <LockIcon color="error" sx={{ fontSize: 80, mb: 1 }} />
      <Typography variant="h4" fontWeight={700}>Unauthorized</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>You do not have permission to open this page.</Typography>
      <Button variant="contained" onClick={() => navigate('/')}>Go Home</Button>
    </Box>
  );
}
