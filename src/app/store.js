import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import booksReducer from '../features/books/booksSlice';
import borrowsReducer from '../features/borrows/borrowsSlice';
import usersReducer from '../features/users/usersSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    books: booksReducer,
    borrows: borrowsReducer,
    users: usersReducer,
    ui: uiReducer,
  },
});
