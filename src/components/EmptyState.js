import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

export default function EmptyState({ message = 'Nothing here yet', icon }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
      {icon || <InboxOutlinedIcon sx={{ fontSize: 56, mb: 1 }} />}
      <Typography variant="subtitle1">{message}</Typography>
    </Box>
  );
}
