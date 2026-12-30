import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { snackbar: { open: false, message: '', severity: 'success' } },
  reducers: {
    showSnackbar: (state, action) => {
      const { message, severity = 'success' } = action.payload;
      state.snackbar = { open: true, message, severity };
    },
    hideSnackbar: (state) => {
      state.snackbar.open = false;
    },
  },
});

export const { showSnackbar, hideSnackbar } = uiSlice.actions;
export default uiSlice.reducer;
