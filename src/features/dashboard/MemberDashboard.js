import { useEffect } from 'react';
import { Alert, Box, Card, CardContent, Grid, List, ListItem, ListItemText, Typography } from '@mui/material';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyBorrows } from '../borrows/borrowsSlice';
import { formatDate, isDueSoon, isOverdue } from '../../utils/dateHelpers';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function MemberDashboard() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { items, loading, error } = useSelector((s) => s.borrows);

  useEffect(() => {
    dispatch(fetchMyBorrows(user.id));
  }, [dispatch, user.id]);

  if (loading && items.length === 0) return <Loader />;

  const active = items.filter((b) => b.status === 'issued').length;
  const pending = items.filter((b) => b.status === 'pending').length;
  const overdue = items.filter(isOverdue).length;
  const dueSoon = items.filter((b) => isDueSoon(b) || isOverdue(b));

  return (
    <Box>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>Hello, {user.name}</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}><StatCard label="Active borrows" value={active} icon={<AutorenewIcon />} color="primary" /></Grid>
        <Grid item xs={12} sm={6} md={4}><StatCard label="Pending requests" value={pending} icon={<HourglassTopIcon />} color="secondary" /></Grid>
        <Grid item xs={12} sm={6} md={4}><StatCard label="Overdue books" value={overdue} icon={<WarningAmberIcon />} color="error" /></Grid>
      </Grid>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>Due soon</Typography>
          {dueSoon.length === 0 ? (
            <Typography color="text.secondary">No books due soon.</Typography>
          ) : (
            <List dense>
              {dueSoon.map((b) => (
                <ListItem key={b.id} divider>
                  <ListItemText
                    primary={b.bookTitle}
                    secondary={`Due ${formatDate(b.dueDate)}${isOverdue(b) ? ' (overdue)' : ''}`}
                    secondaryTypographyProps={{ color: isOverdue(b) ? 'error' : 'text.secondary' }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
