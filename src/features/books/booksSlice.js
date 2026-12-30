import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { getErrorMessage } from '../../utils/constants';
import { approveBorrow, returnBook } from '../borrows/borrowsSlice';

export const fetchBooks = createAsyncThunk('books/fetchBooks', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/books');
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not load books'));
  }
});

export const addBook = createAsyncThunk('books/addBook', async (book, { rejectWithValue }) => {
  try {
    const totalCopies = Number(book.totalCopies);
    const { data } = await api.post('/books', {
      ...book,
      totalCopies,
      availableCopies: totalCopies,
      createdAt: new Date().toISOString(),
    });
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not add book'));
  }
});

// Rule 8: totalCopies cannot be lower than copies currently issued.
export const updateBook = createAsyncThunk('books/updateBook', async ({ id, changes }, { rejectWithValue }) => {
  try {
    const { data: current } = await api.get(`/books/${id}`);
    const issued = current.totalCopies - current.availableCopies;
    const newTotal = Number(changes.totalCopies);
    if (newTotal < issued) {
      return rejectWithValue(`${issued} copies are currently issued. Total copies cannot be lower than that.`);
    }
    const { data } = await api.patch(`/books/${id}`, {
      ...changes,
      totalCopies: newTotal,
      availableCopies: newTotal - issued,
    });
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not update book'));
  }
});

// Delete restriction: not allowed if any copy is issued.
export const deleteBook = createAsyncThunk('books/deleteBook', async (id, { rejectWithValue }) => {
  try {
    const { data: current } = await api.get(`/books/${id}`);
    if (current.availableCopies < current.totalCopies) {
      return rejectWithValue('Cannot delete: some copies of this book are currently issued.');
    }
    const { data: issued } = await api.get('/borrows', { params: { bookId: id, status: 'issued' } });
    if (issued.length > 0) {
      return rejectWithValue('Cannot delete: some copies of this book are currently issued.');
    }
    await api.delete(`/books/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not delete book'));
  }
});

const booksSlice = createSlice({
  name: 'books',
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
    const replaceBook = (state, action) => {
      const book = action.payload.book;
      const i = state.items.findIndex((b) => b.id === book.id);
      if (i !== -1) state.items[i] = book;
    };
    builder
      .addCase(fetchBooks.pending, pending)
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchBooks.rejected, rejected)
      .addCase(addBook.pending, pending)
      .addCase(addBook.fulfilled, (state, action) => {
        state.loading = false;
        state.items.push(action.payload);
      })
      .addCase(addBook.rejected, rejected)
      .addCase(updateBook.pending, pending)
      .addCase(updateBook.fulfilled, (state, action) => {
        state.loading = false;
        const i = state.items.findIndex((b) => b.id === action.payload.id);
        if (i !== -1) state.items[i] = action.payload;
      })
      .addCase(updateBook.rejected, rejected)
      .addCase(deleteBook.pending, pending)
      .addCase(deleteBook.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((b) => b.id !== action.payload);
      })
      .addCase(deleteBook.rejected, rejected)
      .addCase(approveBorrow.fulfilled, replaceBook)
      .addCase(returnBook.fulfilled, replaceBook);
  },
});

export default booksSlice.reducer;
