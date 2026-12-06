import { setOnline } from '@/hooks/useNetwork';
import router from '@/router';
import i18n from '@/locales';
import { warn } from '@/utils/toast';
import { paths } from './paths';

// The starter's offline behavior: send the user to the no-internet page, remember where they
// were in `?redirect=`, and send them back when the connection returns. This file is yours;
// change it or drop it, and `useNetwork` keeps working.

const noInternetUrl = (target: string) =>
  `${paths.errors.noInternet}?${new URLSearchParams({ redirect: target })}`;

const currentUrl = () => {
  const { pathname, search } = router.state.location;
  return { pathname, fullPath: `${pathname}${search}`, search };
};

export const handleOffline = (target?: string) => {
  setOnline(false);

  const route = currentUrl();
  if (route.pathname === paths.errors.noInternet) return;

  void router.navigate(noInternetUrl(target ?? route.fullPath));
};

export const handleOnline = () => {
  setOnline(true);

  const route = currentUrl();
  if (route.pathname !== paths.errors.noInternet) return;

  const target = new URLSearchParams(route.search).get('redirect');
  void router.navigate(target || paths.dashboard.root);
};

export const tryAgain = () => {
  if (navigator.onLine) {
    handleOnline();
  } else {
    warn(i18n.t('common.stillOffline'));
  }
};
