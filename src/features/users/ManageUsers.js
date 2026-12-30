import { useEffect } from 'react';
import { Alert, Box, MenuItem, Paper, Select, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { changeUserRole, fetchUsers, toggleBlockUser } from './usersSlice';
import { showSnackbar } from '../../app/uiSlice';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function ManageUsers() {
  const dispatch = useDispatch();
  const me = useSelector((s) => s.auth.user);
  const { items, loading, error } = useSelector((s) => s.users);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const notify = (result, ok) => {
    const success = result.meta.requestStatus === 'fulfilled';
    dispatch(showSnackbar({ message: success ? ok : result.payload || 'Update failed', severity: success ? 'success' : 'error' }));
  };

  const handleRole = async (user, role) => notify(await dispatch(changeUserRole({ id: user.id, role })), 'Role updated');
  const handleBlock = async (user, isBlocked) => notify(await dispatch(toggleBlockUser({ id: user.id, isBlocked })), isBlocked ? 'User blocked' : 'User unblocked');

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {loading && items.length === 0 ? (
        <Loader />
      ) : items.length === 0 ? (
        <EmptyState message="No users found" />
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Blocked</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((u) => {
                const isSelf = u.id === me.id;
                return (
                  <TableRow key={u.id} hover>
                    <TableCell>{u.name}{isSelf ? ' (you)' : ''}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell>
                      <Select size="small" value={u.role} disabled={isSelf || loading} onChange={(e) => handleRole(u, e.target.value)} sx={{ minWidth: 130, textTransform: 'capitalize' }}>
                        <MenuItem value="member">Member</MenuItem>
                        <MenuItem value="librarian">Librarian</MenuItem>
                        <MenuItem value="admin">Admin</MenuItem>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Switch checked={!!u.isBlocked} color="error" disabled={isSelf || loading} onChange={(e) => handleBlock(u, e.target.checked)} />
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
