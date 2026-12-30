import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { restoreSession } from './features/auth/authSlice';
import { ROLE_HOME } from './utils/constants';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import GlobalSnackbar from './components/GlobalSnackbar';
import Loader from './components/Loader';
import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import ProfilePage from './features/auth/ProfilePage';
import MemberDashboard from './features/dashboard/MemberDashboard';
import StaffDashboard from './features/dashboard/StaffDashboard';
import AdminDashboard from './features/dashboard/AdminDashboard';
import BrowseBooks from './features/books/BrowseBooks';
import BookDetails from './features/books/BookDetails';
import ManageBooks from './features/books/ManageBooks';
import MyBorrows from './features/borrows/MyBorrows';
import BorrowRequests from './features/borrows/BorrowRequests';
import ManageUsers from './features/users/ManageUsers';
import NotFound from './components/NotFound';
import Unauthorized from './components/Unauthorized';

const ALL = ['member', 'librarian', 'admin'];
const STAFF = ['librarian', 'admin'];

function RootRedirect() {
  const { user, role } = useSelector((s) => s.auth);
  return <Navigate to={user ? ROLE_HOME[role] : '/login'} replace />;
}

function PublicOnly({ children }) {
  const { user, role } = useSelector((s) => s.auth);
  return user ? <Navigate to={ROLE_HOME[role]} replace /> : children;
}

const guard = (roles, el) => <ProtectedRoute allowedRoles={roles}>{el}</ProtectedRoute>;

export default function App() {
  const dispatch = useDispatch();
  const authLoading = useSelector((s) => s.auth.authLoading);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (authLoading) return <Loader fullScreen />;

  return (
    <>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route element={guard(ALL, <Layout />)}>
          <Route path="/member" element={guard(['member'], <MemberDashboard />)} />
          <Route path="/books" element={guard(['member'], <BrowseBooks />)} />
          <Route path="/books/:id" element={guard(['member'], <BookDetails />)} />
          <Route path="/my-borrows" element={guard(['member'], <MyBorrows />)} />
          <Route path="/profile" element={guard(ALL, <ProfilePage />)} />
          <Route path="/librarian" element={guard(STAFF, <StaffDashboard />)} />
          <Route path="/staff/books" element={guard(STAFF, <ManageBooks />)} />
          <Route path="/staff/requests" element={guard(STAFF, <BorrowRequests />)} />
          <Route path="/admin" element={guard(['admin'], <AdminDashboard />)} />
          <Route path="/admin/users" element={guard(['admin'], <ManageUsers />)} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      <GlobalSnackbar />
    </>
  );
}
