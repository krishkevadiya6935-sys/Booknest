import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';
import { getErrorMessage, MAX_ACTIVE_BORROWS, LOAN_DAYS } from '../../utils/constants';
import { addDays } from '../../utils/dateHelpers';

const SORT = { _sort: 'requestedAt', _order: 'desc' };

// Rules 1 to 3. Re-reads the member's records so the check is always fresh.
export const requestBook = createAsyncThunk('borrows/requestBook', async ({ book, user }, { rejectWithValue }) => {
  try {
    const { data: mine } = await api.get('/borrows', { params: { userId: user.id } });
    const active = mine.filter((b) => b.status === 'pending' || b.status === 'issued');
    if (active.length >= MAX_ACTIVE_BORROWS) {
      return rejectWithValue(`You already have ${MAX_ACTIVE_BORROWS} active borrows or requests.`);
    }
    if (active.some((b) => b.bookId === book.id)) {
      return rejectWithValue('You already have an active request for this book.');
    }
    const { data: latest } = await api.get(`/books/${book.id}`);
    if (latest.availableCopies <= 0) return rejectWithValue('No copies available right now.');

    const { data } = await api.post('/borrows', {
      bookId: book.id,
      bookTitle: book.title,
      userId: user.id,
      userName: user.name,
      status: 'pending',
      requestedAt: new Date().toISOString(),
      issuedAt: null,
      dueDate: null,
      returnedAt: null,
    });
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not send request'));
  }
});

export const fetchMyBorrows = createAsyncThunk('borrows/fetchMyBorrows', async (userId, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/borrows', { params: { userId, ...SORT } });
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not load your borrows'));
  }
});

export const fetchAllBorrows = createAsyncThunk('borrows/fetchAllBorrows', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/borrows', { params: SORT });
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not load borrow records'));
  }
});

// Section 5.6: fetch latest book -> check rule -> PATCH book -> PATCH borrow -> rollback if 2nd fails.
export const approveBorrow = createAsyncThunk('borrows/approveBorrow', async (borrow, { rejectWithValue }) => {
  let oldCopies = null;
  let bookPatched = false;
  try {
    const { data: latestBorrow } = await api.get(`/borrows/${borrow.id}`);
    if (latestBorrow.status !== 'pending') return rejectWithValue('This request is no longer pending.');

    const { data: book } = await api.get(`/books/${borrow.bookId}`);
    if (book.availableCopies <= 0) return rejectWithValue('No copies available to issue.');
    oldCopies = book.availableCopies;

    const { data: updatedBook } = await api.patch(`/books/${book.id}`, { availableCopies: oldCopies - 1 });
    bookPatched = true;

    const { data: updatedBorrow } = await api.patch(`/borrows/${borrow.id}`, {
      status: 'issued',
      issuedAt: new Date().toISOString(),
      dueDate: addDays(LOAN_DAYS),
    });
    return { borrow: updatedBorrow, book: updatedBook };
  } catch (err) {
    if (bookPatched) {
      try {
        await api.patch(`/books/${borrow.bookId}`, { availableCopies: oldCopies });
      } catch {
        /* rollback failed; nothing more we can do */
      }
    }
    return rejectWithValue(getErrorMessage(err, 'Could not approve request'));
  }
});

export const rejectBorrow = createAsyncThunk('borrows/rejectBorrow', async (borrow, { rejectWithValue }) => {
  try {
    const { data: latest } = await api.get(`/borrows/${borrow.id}`);
    if (latest.status !== 'pending') return rejectWithValue('This request is no longer pending.');
    const { data } = await api.patch(`/borrows/${borrow.id}`, { status: 'rejected' });
    return data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not reject request'));
  }
});

export const returnBook = createAsyncThunk('borrows/returnBook', async (borrow, { rejectWithValue }) => {
  let oldCopies = null;
  let bookPatched = false;
  try {
    const { data: latestBorrow } = await api.get(`/borrows/${borrow.id}`);
    if (latestBorrow.status !== 'issued') return rejectWithValue('This book is not currently issued.');

    const { data: book } = await api.get(`/books/${borrow.bookId}`);
    oldCopies = book.availableCopies;
    const newCopies = Math.min(oldCopies + 1, book.totalCopies);

    const { data: updatedBook } = await api.patch(`/books/${book.id}`, { availableCopies: newCopies });
    bookPatched = true;

    const { data: updatedBorrow } = await api.patch(`/borrows/${borrow.id}`, {
      status: 'returned',
      returnedAt: new Date().toISOString(),
    });
    return { borrow: updatedBorrow, book: updatedBook };
  } catch (err) {
    if (bookPatched) {
      try {
        await api.patch(`/books/${borrow.bookId}`, { availableCopies: oldCopies });
      } catch {
        /* rollback failed */
      }
    }
    return rejectWithValue(getErrorMessage(err, 'Could not mark as returned'));
  }
});

// Bonus: member cancels own pending request.
export const cancelBorrow = createAsyncThunk('borrows/cancelBorrow', async (borrow, { rejectWithValue }) => {
  try {
    const { data: latest } = await api.get(`/borrows/${borrow.id}`);
    if (latest.status !== 'pending') return rejectWithValue('Only pending requests can be cancelled.');
    await api.delete(`/borrows/${borrow.id}`);
    return borrow.id;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Could not cancel request'));
  }
});

const upsert = (state, record) => {
  const i = state.items.findIndex((b) => b.id === record.id);
  if (i !== -1) state.items[i] = record;
  else state.items.unshift(record);
};

const borrowsSlice = createSlice({
  name: 'borrows',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    clearBorrows: (state) => {
      state.items = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.loading = true;
      state.error = null;
    };
    const rejected = (state, action) => {
      state.loading = false;
      state.error = action.payload || action.error.message;
    };
    const loaded = (state, action) => {
      state.loading = false;
      state.items = action.payload;
    };
    builder
      .addCase(requestBook.pending, pending)
      .addCase(requestBook.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(requestBook.rejected, rejected)
      .addCase(fetchMyBorrows.pending, pending)
      .addCase(fetchMyBorrows.fulfilled, loaded)
      .addCase(fetchMyBorrows.rejected, rejected)
      .addCase(fetchAllBorrows.pending, pending)
      .addCase(fetchAllBorrows.fulfilled, loaded)
      .addCase(fetchAllBorrows.rejected, rejected)
      .addCase(approveBorrow.pending, pending)
      .addCase(approveBorrow.fulfilled, (state, action) => {
        state.loading = false;
        upsert(state, action.payload.borrow);
      })
      .addCase(approveBorrow.rejected, rejected)
      .addCase(rejectBorrow.pending, pending)
      .addCase(rejectBorrow.fulfilled, (state, action) => {
        state.loading = false;
        upsert(state, action.payload);
      })
      .addCase(rejectBorrow.rejected, rejected)
      .addCase(returnBook.pending, pending)
      .addCase(returnBook.fulfilled, (state, action) => {
        state.loading = false;
        upsert(state, action.payload.borrow);
      })
      .addCase(returnBook.rejected, rejected)
      .addCase(cancelBorrow.pending, pending)
      .addCase(cancelBorrow.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((b) => b.id !== action.payload);
      })
      .addCase(cancelBorrow.rejected, rejected);
  },
});

export const { clearBorrows } = borrowsSlice.actions;
export default borrowsSlice.reducer;
