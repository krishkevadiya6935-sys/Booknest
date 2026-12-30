import { useEffect, useState } from 'react';
import { Alert, Box, Button, Paper, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { cancelBorrow, fetchMyBorrows } from './borrowsSlice';
import { showSnackbar } from '../../app/uiSlice';
import { formatDate, isOverdue } from '../../utils/dateHelpers';
import StatusChip from '../../components/StatusChip';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function MyBorrows() {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const { items, loading, error } = useSelector((s) => s.borrows);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    dispatch(fetchMyBorrows(user.id));
  }, [dispatch, user.id]);

  const tabs = [
    { label: 'Pending', rows: items.filter((b) => b.status === 'pending') },
    { label: 'Issued', rows: items.filter((b) => b.status === 'issued') },
    { label: 'History', rows: items.filter((b) => b.status === 'returned' || b.status === 'rejected') },
  ];
  const rows = tabs[tab].rows;

  const handleCancel = async (borrow) => {
    const result = await dispatch(cancelBorrow(borrow));
    const ok = cancelBorrow.fulfilled.match(result);
    dispatch(showSnackbar({ message: ok ? 'Request cancelled' : result.payload || 'Could not cancel', severity: ok ? 'success' : 'error' }));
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
        <EmptyState message="No records here" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Book</TableCell>
                <TableCell>Requested</TableCell>
                {tab !== 0 && <TableCell>Issued</TableCell>}
                {tab === 1 && <TableCell>Due date</TableCell>}
                {tab === 2 && <TableCell>Returned</TableCell>}
                <TableCell>Status</TableCell>
                {tab === 0 && <TableCell align="right">Action</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((b) => {
                const overdue = isOverdue(b);
                return (
                  <TableRow key={b.id} hover sx={overdue ? { bgcolor: (t) => `${t.palette.error.main}14`, '& td': { color: 'error.main' } } : undefined}>
                    <TableCell>{b.bookTitle}</TableCell>
                    <TableCell>{formatDate(b.requestedAt)}</TableCell>
                    {tab !== 0 && <TableCell>{formatDate(b.issuedAt)}</TableCell>}
                    {tab === 1 && (
                      <TableCell>
                        {formatDate(b.dueDate)}
                        {overdue && <Typography component="span" variant="caption" fontWeight={700} sx={{ ml: 1 }}>OVERDUE</Typography>}
                      </TableCell>
                    )}
                    {tab === 2 && <TableCell>{formatDate(b.returnedAt)}</TableCell>}
                    <TableCell><StatusChip status={b.status} /></TableCell>
                    {tab === 0 && (
                      <TableCell align="right">
                        <Button size="small" color="error" onClick={() => handleCancel(b)} disabled={loading}>Cancel</Button>
                      </TableCell>
                    )}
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
