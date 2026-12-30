import { useEffect } from 'react';
import { Alert, Box, Grid } from '@mui/material';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks } from '../books/booksSlice';
import { fetchAllBorrows } from '../borrows/borrowsSlice';
import { isOverdue } from '../../utils/dateHelpers';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function StaffDashboard() {
  const dispatch = useDispatch();
  const books = useSelector((s) => s.books);
  const borrows = useSelector((s) => s.borrows);

  useEffect(() => {
    dispatch(fetchBooks());
    dispatch(fetchAllBorrows());
  }, [dispatch]);

  if ((books.loading || borrows.loading) && books.items.length === 0) return <Loader />;

  const error = books.error || borrows.error;

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Total books" value={books.items.length} icon={<LibraryBooksIcon />} color="primary" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Pending requests" value={borrows.items.filter((b) => b.status === 'pending').length} icon={<HourglassTopIcon />} color="secondary" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Currently issued" value={borrows.items.filter((b) => b.status === 'issued').length} icon={<AutorenewIcon />} color="info" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Overdue" value={borrows.items.filter(isOverdue).length} icon={<WarningAmberIcon />} color="error" /></Grid>
      </Grid>
    </Box>
  );
}
