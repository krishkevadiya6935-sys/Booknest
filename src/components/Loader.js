import { Box, CircularProgress } from '@mui/material';

export default function Loader({ fullScreen = false }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        ...(fullScreen ? { height: '100vh' } : { py: 6 }),
      }}
    >
      <CircularProgress color="primary" />
    </Box>
  );
}
