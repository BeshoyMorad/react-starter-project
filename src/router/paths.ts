// Every page URL, by name. Navigate with these, never with a literal:
//   navigate(paths.errors.accessDenied)   <Link to={paths.dashboard.root}>
// A path with a param is built with `generatePath(paths.x.detail, { id })` from react-router.

export const paths = {
  auth: {
    login: '/auth/login',
  },
  dashboard: {
    root: '/',
  },
  errors: {
    accessDenied: '/access-denied',
    serverError: '/internal-server-error',
    noInternet: '/no-internet',
  },
};
