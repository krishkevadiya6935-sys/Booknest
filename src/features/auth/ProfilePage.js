import { useState } from 'react';
import { Box, Button, Card, CardContent, Chip, CircularProgress, TextField, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile } from './authSlice';
import { showSnackbar } from '../../app/uiSlice';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((s) => s.auth);
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    setError('');
    const result = await dispatch(updateProfile({ id: user.id, name: name.trim() }));
    if (updateProfile.fulfilled.match(result)) dispatch(showSnackbar({ message: 'Profile updated' }));
    else dispatch(showSnackbar({ message: result.payload || 'Update failed', severity: 'error' }));
  };

  return (
    <Card sx={{ maxWidth: 520 }}>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>My Profile</Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField fullWidth margin="normal" label="Name" value={name} onChange={(e) => setName(e.target.value)} error={!!error} helperText={error} />
          <TextField fullWidth margin="normal" label="Email" value={user?.email || ''} InputProps={{ readOnly: true }} />
          <Box sx={{ my: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>Role</Typography>
            <Chip label={user?.role} color="secondary" sx={{ textTransform: 'capitalize' }} />
          </Box>
          <Button type="submit" variant="contained" disabled={loading || name.trim() === user?.name}>
            {loading ? <CircularProgress size={22} color="inherit" /> : 'Save changes'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
