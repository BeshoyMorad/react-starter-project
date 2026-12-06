import { describe, it, expect, vi } from 'vitest';
// The store first: it imports the router, which imports the guards, which import the store again.
import { useAuthStore } from '@/stores/auth';
import { paths } from './paths';
import router from './index';

// Stores and API code import the router directly. The import loop above is safe because the
// router is only used when a function runs, never while the modules load. This pins that.
describe('router imported by stores', () => {
  it('loads through the import loop and navigates from the auth store', () => {
    const navigate = vi.spyOn(router, 'navigate').mockResolvedValue(undefined);

    useAuthStore.getState().clearAuth();

    expect(navigate).toHaveBeenCalledWith(paths.auth.login);
  });
});
