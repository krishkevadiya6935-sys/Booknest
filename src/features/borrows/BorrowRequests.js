import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { approveBorrow, fetchAllBorrows, rejectBorrow, returnBook } from './borrowsSlice';
import { fetchBooks } from '../books/booksSlice';
import { showSnackbar } from '../../app/uiSlice';
import { formatDate, isOverdue } from '../../utils/dateHelpers';
import StatusChip from '../../components/StatusChip';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function BorrowRequests() {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((s) => s.borrows);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    dispatch(fetchAllBorrows());
    dispatch(fetchBooks());
  }, [dispatch]);

  const tabs = [
    { label: 'Pending', rows: items.filter((b) => b.status === 'pending') },
    { label: 'Issued', rows: items.filter((b) => b.status === 'issued') },
    { label: 'All', rows: items },
  ];
  const rows = tabs[tab].rows;

  const run = async (thunk, borrow, okMsg, failMsg) => {
    const result = await dispatch(thunk(borrow));
    const ok = result.meta.requestStatus === 'fulfilled';
    dispatch(showSnackbar({ message: ok ? okMsg : result.payload || failMsg, severity: ok ? 'success' : 'error' }));
  };

  return (
    <Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        {tabs.map((t) => (
          <Tab key={t.label} label={`${t.label} (${t.rows.length})`} />
        ))}
      </Tabs>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && items.length === 0 ? (
        <Loader />
      ) : rows.length === 0 ? (
        <EmptyState message="No records found" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell>Book</TableCell>
                <TableCell>Requested</TableCell>
                <TableCell>Issued</TableCell>
                <TableCell>Due</TableCell>
                <TableCell>Returned</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((b) => {
                const overdue = isOverdue(b);
                return (
                  <TableRow key={b.id} hover>
                    <TableCell>{b.userName}</TableCell>
                    <TableCell>{b.bookTitle}</TableCell>
                    <TableCell>{formatDate(b.requestedAt)}</TableCell>
                    <TableCell>{formatDate(b.issuedAt)}</TableCell>
                    <TableCell sx={overdue ? { color: 'error.main', fontWeight: 700 } : undefined}>
                      {formatDate(b.dueDate)}
                      {overdue && <Typography component="span" variant="caption" sx={{ ml: 1 }}>OVERDUE</Typography>}
                    </TableCell>
                    <TableCell>{formatDate(b.returnedAt)}</TableCell>
                    <TableCell><StatusChip status={b.status} /></TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                      {b.status === 'pending' && (
                        <>
                          <Button size="small" variant="contained" color="success" disabled={loading} sx={{ mr: 1 }} onClick={() => run(approveBorrow, b, 'Request approved', 'Could not approve')}>Approve</Button>
                          <Button size="small" variant="outlined" color="error" disabled={loading} onClick={() => run(rejectBorrow, b, 'Request rejected', 'Could not reject')}>Reject</Button>
                        </>
                      )}
                      {b.status === 'issued' && (
                        <Button size="small" variant="contained" disabled={loading} onClick={() => run(returnBook, b, 'Marked as returned', 'Could not mark returned')}>Mark Returned</Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
