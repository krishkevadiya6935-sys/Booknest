import { useEffect } from 'react';
import { Alert, Box, Grid } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import BadgeIcon from '@mui/icons-material/Badge';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../users/usersSlice';
import { fetchBooks } from '../books/booksSlice';
import { fetchAllBorrows } from '../borrows/borrowsSlice';
import StatCard from '../../components/StatCard';
import Loader from '../../components/Loader';

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.users);
  const books = useSelector((s) => s.books);
  const borrows = useSelector((s) => s.borrows);

  useEffect(() => {
    dispatch(fetchUsers());
    dispatch(fetchBooks());
    dispatch(fetchAllBorrows());
  }, [dispatch]);

  if (users.loading && users.items.length === 0) return <Loader />;

  const error = users.error || books.error || borrows.error;

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Total users" value={users.items.length} icon={<PeopleIcon />} color="primary" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Librarians" value={users.items.filter((u) => u.role === 'librarian').length} icon={<BadgeIcon />} color="secondary" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Total books" value={books.items.length} icon={<LibraryBooksIcon />} color="info" /></Grid>
        <Grid item xs={12} sm={6} md={3}><StatCard label="Currently issued" value={borrows.items.filter((b) => b.status === 'issued').length} icon={<AutorenewIcon />} color="success" /></Grid>
      </Grid>
    </Box>
  );
}
