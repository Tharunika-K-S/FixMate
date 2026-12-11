export const ROLE_DASHBOARD_PATHS = {
  customer: '/customer/dashboard',
  provider: '/provider/dashboard',
  admin: '/admin/dashboard',
};

export const getDashboardPathByRole = (role) => ROLE_DASHBOARD_PATHS[role] || '/';
