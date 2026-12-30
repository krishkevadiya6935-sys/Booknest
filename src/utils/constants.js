export const ROLES = { MEMBER: 'member', LIBRARIAN: 'librarian', ADMIN: 'admin' };

export const MAX_ACTIVE_BORROWS = 3;
export const LOAN_DAYS = 7;
export const SESSION_KEY = 'booknest_user_id';

export const ROLE_HOME = {
  member: '/member',
  librarian: '/librarian',
  admin: '/admin',
};

export const STATUS_COLORS = {
  pending: 'warning',
  issued: 'info',
  returned: 'success',
  rejected: 'error',
};

export const getErrorMessage = (err, fallback = 'Something went wrong') =>
  err?.response?.data?.message || (err?.message === 'Network Error' ? 'Cannot reach the server. Is JSON Server running?' : err?.message) || fallback;
