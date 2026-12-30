import { Box, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
import PersonIcon from '@mui/icons-material/Person';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { NavLink } from 'react-router-dom';

const MENUS = {
  member: [
    { label: 'Dashboard', to: '/member', icon: <DashboardIcon /> },
    { label: 'Browse Books', to: '/books', icon: <MenuBookIcon /> },
    { label: 'My Borrows', to: '/my-borrows', icon: <AssignmentIcon /> },
    { label: 'Profile', to: '/profile', icon: <PersonIcon /> },
  ],
  librarian: [
    { label: 'Dashboard', to: '/librarian', icon: <DashboardIcon /> },
    { label: 'Manage Books', to: '/staff/books', icon: <LibraryBooksIcon /> },
    { label: 'Borrow Requests', to: '/staff/requests', icon: <SwapHorizIcon /> },
    { label: 'Profile', to: '/profile', icon: <PersonIcon /> },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: <DashboardIcon /> },
    { label: 'Manage Users', to: '/admin/users', icon: <PeopleIcon /> },
    { label: 'Manage Books', to: '/staff/books', icon: <LibraryBooksIcon /> },
    { label: 'Borrow Requests', to: '/staff/requests', icon: <SwapHorizIcon /> },
    { label: 'Profile', to: '/profile', icon: <PersonIcon /> },
  ],
};

export const getMenu = (role) => MENUS[role] || [];

export default function Sidebar({ role, onNavigate }) {
  return (
    <Box>
      <Toolbar sx={{ gap: 1 }}>
        <MenuBookIcon color="secondary" />
        <Typography variant="h6" fontWeight={700} color="primary">
          BookNest
        </Typography>
      </Toolbar>
      <List>
        {getMenu(role).map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            end
            onClick={onNavigate}
            sx={{
              mx: 1,
              borderRadius: 2,
              '&.active': { bgcolor: 'primary.main', color: 'primary.contrastText', '& .MuiListItemIcon-root': { color: 'primary.contrastText' } },
              '&.active:hover': { bgcolor: 'primary.dark' },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );
}
