export const formatDate = (iso) => {
  if (!iso) return '-';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

export const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export const isOverdue = (borrow) =>
  borrow.status === 'issued' && !!borrow.dueDate && new Date(borrow.dueDate) < startOfToday();

export const isDueSoon = (borrow, days = 3) => {
  if (borrow.status !== 'issued' || !borrow.dueDate) return false;
  const due = new Date(borrow.dueDate);
  const limit = startOfToday();
  limit.setDate(limit.getDate() + days + 1);
  return due >= startOfToday() && due < limit;
};
