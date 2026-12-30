import { useEffect, useState } from 'react';
import { Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';

const empty = { title: '', author: '', category: '', description: '', totalCopies: '', coverUrl: '' };

export default function BookForm({ open, book, loading, onSubmit, onClose }) {
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(book ? { ...empty, ...book, totalCopies: String(book.totalCopies) } : empty);
      setErrors({});
    }
  }, [open, book]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    if (!form.author.trim()) e.author = 'Author is required';
    if (!form.category.trim()) e.category = 'Category is required';
    const n = Number(form.totalCopies);
    if (!form.totalCopies || !Number.isInteger(n) || n <= 0) e.totalCopies = 'Enter a positive whole number';
    if (form.coverUrl && !/^https?:\/\/\S+$/.test(form.coverUrl.trim())) e.coverUrl = 'Enter a valid URL (http or https)';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      title: form.title.trim(),
      author: form.author.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      totalCopies: Number(form.totalCopies),
      coverUrl: form.coverUrl.trim(),
    });
  };

  return (
    <Dialog open={open} onClose={loading ? undefined : onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle>{book ? 'Edit Book' : 'Add Book'}</DialogTitle>
        <DialogContent>
          <TextField fullWidth margin="dense" label="Title" name="title" value={form.title} onChange={handleChange} error={!!errors.title} helperText={errors.title} />
          <TextField fullWidth margin="dense" label="Author" name="author" value={form.author} onChange={handleChange} error={!!errors.author} helperText={errors.author} />
          <TextField fullWidth margin="dense" label="Category" name="category" value={form.category} onChange={handleChange} error={!!errors.category} helperText={errors.category} />
          <TextField fullWidth margin="dense" label="Description" name="description" multiline rows={3} value={form.description} onChange={handleChange} />
          <TextField fullWidth margin="dense" label="Total copies" name="totalCopies" type="number" inputProps={{ min: 1 }} value={form.totalCopies} onChange={handleChange} error={!!errors.totalCopies} helperText={errors.totalCopies} />
          <TextField fullWidth margin="dense" label="Cover URL (optional)" name="coverUrl" value={form.coverUrl} onChange={handleChange} error={!!errors.coverUrl} helperText={errors.coverUrl} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? <CircularProgress size={22} color="inherit" /> : book ? 'Save' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
