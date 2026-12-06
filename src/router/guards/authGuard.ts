import { redirect, type LoaderFunctionArgs } from 'react-router';
import { useAuthStore } from '@/stores/auth';
import { paths } from '@/router/paths';
import { saveRedirectUrl } from '@/router/redirect';

/** Loader for pages that need a signed-in user. */
export const authGuard = ({ request }: LoaderFunctionArgs) => {
  if (!useAuthStore.getState().isAuthenticated) {
    const url = new URL(request.url);
    saveRedirectUrl(`${url.pathname}${url.search}`);
    return redirect(paths.auth.login);
  }
  return null;
};
