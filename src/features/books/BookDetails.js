import { useEffect } from 'react';
import { Alert, Box, Button, Card, CardContent, CardMedia, Chip, CircularProgress, Grid, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks } from './booksSlice';
import { fetchMyBorrows, requestBook } from '../borrows/borrowsSlice';
import { showSnackbar } from '../../app/uiSlice';
import { MAX_ACTIVE_BORROWS } from '../../utils/constants';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function BookDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const { items: books, loading: booksLoading } = useSelector((s) => s.books);
  const { items: borrows, loading: borrowLoading } = useSelector((s) => s.borrows);

  useEffect(() => {
    dispatch(fetchBooks());
    dispatch(fetchMyBorrows(user.id));
  }, [dispatch, user.id]);

  const book = books.find((b) => String(b.id) === String(id));

  if (booksLoading && !book) return <Loader />;
  if (!book) return <EmptyState message="Book not found" />;

  const active = borrows.filter((b) => b.status === 'pending' || b.status === 'issued');
  const alreadyRequested = active.some((b) => b.bookId === book.id);

  let reason = '';
  if (book.availableCopies <= 0) reason = 'No copies are available right now.';
  else if (alreadyRequested) reason = 'You already have an active request for this book.';
  else if (active.length >= MAX_ACTIVE_BORROWS) reason = `You have reached the limit of ${MAX_ACTIVE_BORROWS} active borrows.`;

  const handleRequest = async () => {
    const result = await dispatch(requestBook({ book, user }));
    if (requestBook.fulfilled.match(result)) dispatch(showSnackbar({ message: 'Request sent' }));
    else dispatch(showSnackbar({ message: result.payload || 'Could not send request', severity: 'error' }));
  };

  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/books')} sx={{ mb: 2 }}>Back to books</Button>
      <Card>
        <Grid container>
          <Grid item xs={12} md={4}>
            {book.coverUrl ? (
              <CardMedia component="img" image={book.coverUrl} alt={book.title} sx={{ height: '100%', maxHeight: 400, objectFit: 'cover' }} />
            ) : (
              <Box sx={{ height: { xs: 200, md: '100%' }, minHeight: 240, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3, textAlign: 'center' }}>
                <Typography variant="h5">{book.title}</Typography>
              </Box>
            )}
          </Grid>
          <Grid item xs={12} md={8}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h4" fontWeight={700}>{book.title}</Typography>
              <Typography variant="h6" color="text.secondary" gutterBottom>{book.author}</Typography>
              <Box sx={{ display: 'flex', gap: 1, my: 2, flexWrap: 'wrap' }}>
                <Chip label={book.category} variant="outlined" />
                <Chip label={`Total copies: ${book.totalCopies}`} />
                {book.availableCopies > 0 ? <Chip color="success" label={`${book.availableCopies} available`} /> : <Chip color="error" label="Out of stock" />}
              </Box>
              <Typography sx={{ mb: 3 }}>{book.description || 'No description provided.'}</Typography>
              <Button variant="contained" color="secondary" size="large" disabled={!!reason || borrowLoading} onClick={handleRequest}>
                {borrowLoading ? <CircularProgress size={24} color="inherit" /> : 'Request Book'}
              </Button>
              {reason && <Alert severity="info" sx={{ mt: 2 }}>{reason}</Alert>}
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
}
