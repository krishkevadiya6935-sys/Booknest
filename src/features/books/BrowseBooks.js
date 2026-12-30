import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Card, CardActionArea, CardContent, CardMedia, Chip, Grid, InputAdornment, MenuItem, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBooks } from './booksSlice';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function BrowseBooks() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, error } = useSelector((s) => s.books);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    dispatch(fetchBooks());
  }, [dispatch]);

  const categories = useMemo(() => [...new Set(items.map((b) => b.category).filter(Boolean))].sort(), [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (b) =>
        (category === 'all' || b.category === category) &&
        (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    );
  }, [items, search, category]);

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search by title or author"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 220 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
        />
        <TextField select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} sx={{ minWidth: 200 }}>
          <MenuItem value="all">All categories</MenuItem>
          {categories.map((c) => (
            <MenuItem key={c} value={c}>{c}</MenuItem>
          ))}
        </TextField>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && items.length === 0 ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState message="No books found" />
      ) : (
        <Grid container spacing={2}>
          {filtered.map((b) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={b.id}>
              <Card sx={{ height: '100%' }}>
                <CardActionArea onClick={() => navigate(`/books/${b.id}`)} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
                  {b.coverUrl ? (
                    <CardMedia component="img" height="160" image={b.coverUrl} alt={b.title} sx={{ objectFit: 'cover' }} />
                  ) : (
                    <Box sx={{ height: 160, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2, textAlign: 'center' }}>
                      <Typography variant="h6">{b.title}</Typography>
                    </Box>
                  )}
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="subtitle1" fontWeight={600} noWrap>{b.title}</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>{b.author}</Typography>
                    <Box sx={{ mt: 1.5, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                      <Chip size="small" label={b.category} variant="outlined" />
                      {b.availableCopies > 0 ? (
                        <Chip size="small" color="success" label={`${b.availableCopies} available`} />
                      ) : (
                        <Chip size="small" color="error" label="Out of stock" />
                      )}
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
