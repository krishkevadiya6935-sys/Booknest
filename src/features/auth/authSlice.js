import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { SESSION_KEY, getErrorMessage } from '../../utils/constants';

const stripPassword = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...safe } = user;
  return safe;
};

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async ({ name, email, password }, { rejectWithValue }) => {
    try {
      const { data: existing } = await api.get('/users', { params: { email } });
      if (existing.length > 0) return rejectWithValue('This email is already registered');
      const { data } = await api.post('/users', {
        name,
        email,
        password,
        role: 'member',
        isBlocked: false,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem(SESSION_KEY, String(data.id));
      return stripPassword(data);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Registration failed'));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/users', { params: { email, password } });
      if (data.length === 0) return rejectWithValue('Invalid email or password');
      const user = data[0];
      if (user.isBlocked) return rejectWithValue('Your account is blocked. Contact the admin.');
      localStorage.setItem(SESSION_KEY, String(user.id));
      return stripPassword(user);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Login failed'));
    }
  }
);

export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, { rejectWithValue }) => {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    try {
      const { data } = await api.get(`/users/${id}`);
      if (data.isBlocked) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return stripPassword(data);
    } catch (err) {
      if (err?.response?.status === 404) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return rejectWithValue(getErrorMessage(err, 'Could not restore session'));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logoutUser', async () => {
  localStorage.removeItem(SESSION_KEY);
  return true;
});

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ id, name }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/users/${id}`, { name });
      return stripPassword(data);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Could not update profile'));
    }
  }
);

const initialState = {
  user: null,
  role: null,
  authLoading: true,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const setUser = (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.role = action.payload ? action.payload.role : null;
    };
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, setUser)
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, setUser)
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(restoreSession.pending, (state) => {
        state.authLoading = true;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.authLoading = false;
        state.user = action.payload;
        state.role = action.payload ? action.payload.role : null;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.payload || action.error.message;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.role = null;
        state.error = null;
      })
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error.message;
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
