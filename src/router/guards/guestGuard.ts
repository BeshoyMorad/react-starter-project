import { redirect } from 'react-router';
import { useAuthStore } from '@/stores/auth';
import { paths } from '@/router/paths';

/** Loader for pages only a signed-out user sees (login): a signed-in user goes home. */
export const guestGuard = () => {
  return useAuthStore.getState().isAuthenticated ? redirect(paths.dashboard.root) : null;
};
