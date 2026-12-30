import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Link, TextField, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from './authSlice';
import { showSnackbar } from '../../app/uiSlice';
import { ROLE_HOME } from '../../utils/constants';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) dispatch(clearAuthError());
  };

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!emailOk(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(loginUser({ email: form.email.trim(), password: form.password }));
    if (loginUser.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: `Welcome, ${result.payload.name}` }));
      navigate(ROLE_HOME[result.payload.role], { replace: true });
    } else {
      dispatch(showSnackbar({ message: result.payload || 'Login failed', severity: 'error' }));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>BookNest</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>Sign in to your library account</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField fullWidth margin="normal" label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={!!errors.email} helperText={errors.email} />
            <TextField fullWidth margin="normal" label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={!!errors.password} helperText={errors.password} />
            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ mt: 2 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
            </Button>
          </Box>
          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            New here? <Link component={RouterLink} to="/register">Create an account</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
