import { useState } from 'react';
import { Alert, Box, Button, Card, CardContent, CircularProgress, Link, TextField, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from './authSlice';
import { showSnackbar } from '../../app/uiSlice';
import { ROLE_HOME } from '../../utils/constants';

const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v);

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) dispatch(clearAuthError());
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!emailOk(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await dispatch(registerUser({ name: form.name.trim(), email: form.email.trim(), password: form.password }));
    if (registerUser.fulfilled.match(result)) {
      dispatch(showSnackbar({ message: 'Account created successfully' }));
      navigate(ROLE_HOME[result.payload.role], { replace: true });
    } else {
      dispatch(showSnackbar({ message: result.payload || 'Registration failed', severity: 'error' }));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Card sx={{ width: '100%', maxWidth: 440 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>Create account</Typography>
          <Typography color="text.secondary" sx={{ mb: 2 }}>Join BookNest as a member</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField fullWidth margin="normal" label="Name" name="name" value={form.name} onChange={handleChange} error={!!errors.name} helperText={errors.name} />
            <TextField fullWidth margin="normal" label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={!!errors.email} helperText={errors.email} />
            <TextField fullWidth margin="normal" label="Password" name="password" type="password" value={form.password} onChange={handleChange} error={!!errors.password} helperText={errors.password} />
            <TextField fullWidth margin="normal" label="Confirm password" name="confirm" type="password" value={form.confirm} onChange={handleChange} error={!!errors.confirm} helperText={errors.confirm} />
            <Button type="submit" fullWidth variant="contained" size="large" disabled={loading} sx={{ mt: 2 }}>
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Register'}
            </Button>
          </Box>
          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            Already have an account? <Link component={RouterLink} to="/login">Login</Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
