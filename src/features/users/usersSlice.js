import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/constants';

const stripPassword = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...safe } = user;
  return safe;
};

export const fetchUsers = createAsyncThunk('users/fetchUsers', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/users');
    return data.map(stripPassword);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not load users'));
  }
});

export const changeUserRole = createAsyncThunk('users/changeUserRole', async ({ id, role }, { getState, rejectWithValue }) => {
  try {
    if (getState().auth.user?.id === id) return rejectWithValue('You cannot change your own role.');
    const { data } = await api.patch(`/users/${id}`, { role });
    return stripPassword(data);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not change role'));
  }
});

export const toggleBlockUser = createAsyncThunk('users/toggleBlockUser', async ({ id, isBlocked }, { getState, rejectWithValue }) => {
  try {
    if (getState().auth.user?.id === id) return rejectWithValue('You cannot block your own account.');
    const { data } = await api.patch(`/users/${id}`, { isBlocked });
    return stripPassword(data);
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not update user'));
  }
});

const usersSlice = createSlice({
  name: 'users',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload || action.error.message;
    };
    const replace = (state, action) => {
      state.loading = false;
      const i = state.items.findIndex((u) => u.id === action.payload.id);
      if (i !== -1) state.items[i] = action.payload;
    };
    builder
      .addCase(fetchUsers.pending, pending)
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, rejected)
      .addCase(changeUserRole.pending, pending)
      .addCase(changeUserRole.fulfilled, replace)
      .addCase(changeUserRole.rejected, rejected)
      .addCase(toggleBlockUser.pending, pending)
      .addCase(toggleBlockUser.fulfilled, replace)
      .addCase(toggleBlockUser.rejected, rejected);
  },
});

export default usersSlice.reducer;
