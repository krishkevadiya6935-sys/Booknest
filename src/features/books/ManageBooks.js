import { useEffect, useMemo, useState } from 'react';
import { Alert, Box, Button, IconButton, InputAdornment, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import { useDispatch, useSelector } from 'react-redux';
import { addBook, deleteBook, fetchBooks, updateBook } from './booksSlice';
import { showSnackbar } from '../../app/uiSlice';
import BookForm from './BookForm';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function ManageBooks() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.books);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchBooks());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q));
  }, [items, search]);

  const notify = (result, ok, fail) => {
    const success = result.meta.requestStatus === 'fulfilled';
    dispatch(showSnackbar({ message: success ? ok : result.payload || fail, severity: success ? 'success' : 'error' }));
    return success;
  };

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (book) => {
    setEditing(book);
    setFormOpen(true);
  };

  const handleSubmit = async (values) => {
    const result = editing
      ? await dispatch(updateBook({ id: editing.id, changes: values }))
      : await dispatch(addBook(values));
    if (notify(result, editing ? 'Book updated' : 'Book added', 'Could not save book')) setFormOpen(false);
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteBook(toDelete.id));
    notify(result, 'Book deleted', 'Could not delete book');
    setToDelete(null);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          placeholder="Search books"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 220 }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
        />
        <Button variant="contained" startIcon={<AddIcon />} onClick={openAdd}>Add Book</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && items.length === 0 ? (
        <Loader />
      ) : filtered.length === 0 ? (
        <EmptyState message="No books found" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Title</TableCell>
                <TableCell>Author</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="center">Available / Total</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map((b) => (
                <TableRow key={b.id} hover>
                  <TableCell>{b.title}</TableCell>
                  <TableCell>{b.author}</TableCell>
                  <TableCell>{b.category}</TableCell>
                  <TableCell align="center">{b.availableCopies} / {b.totalCopies}</TableCell>
                  <TableCell align="right">
                    <Tooltip title="Edit"><IconButton color="primary" onClick={() => openEdit(b)}><EditIcon /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton color="error" onClick={() => setToDelete(b)}><DeleteIcon /></IconButton></Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <BookForm open={formOpen} book={editing} loading={loading} onSubmit={handleSubmit} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={!!toDelete}
        title="Delete book"
        message={toDelete ? `Delete "${toDelete.title}"? This cannot be undone.` : ''}
        confirmText="Delete"
        loading={loading}
        onConfirm={handleDelete}
        onClose={() => setToDelete(null)}
      />
    </Box>
  );
}
