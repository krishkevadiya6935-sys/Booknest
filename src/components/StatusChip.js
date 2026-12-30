import { Chip } from '@mui/material';
import { STATUS_COLORS } from '../utils/constants';

export default function StatusChip({ status }) {
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : '-';
  return <Chip size="small" label={label} color={STATUS_COLORS[status] || 'default'} />;
}
