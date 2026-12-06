import type { DocPageContent } from '@/modules/doc/shared/types';

export const DOC_CONTENT: DocPageContent = {
  title: 'API Structure',
  description:
    'A centralized structure for defining API routes and TanStack Query keys. Use these files as the single source of truth when working with API endpoints and query caching.',
  sections: [
    {
      title: 'Where is the API structure?',
      description:
        'API-related route definitions and query keys are located inside the src/lib directory. New developers can start from this folder when they need to find or add an API endpoint or query key.',
      structure: `📁 src/
├── 📁 lib/
│   ├── 📁 api/
│   │   └── 📄 endpoints.ts
│   └── 📄 queryKeys.ts       (merges module keys)
└── 📁 modules/
    └── 📁 users/
        └── 📄 users.keys.ts  (createQueryKeys)`,
      code: `import { apiRoute } from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/queryKeys';`,
      header: 'Import',
    },
    {
      title: 'API Endpoints',
      description:
        'The endpoints.ts file contains the registered API routes used by the application. Each route has a name, a uri with {param} placeholders ({param?} when optional) and a method. apiRoute(name, params) builds the URL (other params become the query string) and apiEndpoint(name, params) returns { url, method }. TypeScript knows the params each route needs.',
      howToUse:
        'Add or find the API route inside endpoints.ts, then use apiRoute() wherever the application needs to generate the endpoint URL.',
      code: `import { createRoutes } from '@/utils/routeBuilder';

export const { routes, route: apiRoute, endpoint: apiEndpoint } = createRoutes({
  // USERS
  'users.list': { uri: 'users', method: 'GET' },
  'users.create': { uri: 'users', method: 'POST' },
  'users.detail': { uri: 'users/{id}', method: 'GET' },
  'users.edit': { uri: 'users/{id}', method: 'PATCH' },
  'users.delete': { uri: 'users/{id}', method: 'DELETE' },
  /* <-- ... Add new endpoints routes here --> */
});

apiRoute('users.list', { page: 2 });            // '/users?page=2'
apiRoute('users.detail', { id: 7 });            // '/users/7'
apiEndpoint('users.edit', { id: 7 });           // { url: '/users/7', method: 'PATCH' }
apiRoute('users.detail');                       // type error: id is required`,
      header: 'src/lib/api/endpoints.ts',
    },
    {
      title: 'Query Keys',
      description:
        'Query keys are built with @lukemorales/query-key-factory. Every module declares its own keys in <module>.keys.ts, and src/lib/queryKeys.ts merges them into one typed queryKeys object. This prevents typos, gives autocomplete, and makes queries and invalidations target the same key.',
      howToUse:
        'Define keys in the <module>.keys.ts file of the module with createQueryKeys, register them in src/lib/queryKeys.ts, then read them as queryKeys.<module>.<key>.queryKey (or queryKeys.<module>.<key>(param).queryKey for keys with params). Use queryKeys.<module>._def to invalidate a whole module.',
      code: `// src/modules/users/users.keys.ts  (each module owns its keys)
import { createQueryKeys } from '@lukemorales/query-key-factory';

export const usersKeys = createQueryKeys('users', {
  list: null,                                  // ['users', 'list']
  details: (id: number | string) => [id],      // ['users', 'details', id]
  search: (filters: { q: string }) => [{ filters }],
});

// src/lib/queryKeys.ts  (only merges, never defines keys)
import { mergeQueryKeys } from '@lukemorales/query-key-factory';
import { authKeys } from '@/modules/auth/auth.keys';
import { starterKeys } from '@/modules/starter/starter.keys';
import { usersKeys } from '@/modules/users/users.keys';

export const queryKeys = mergeQueryKeys(authKeys, starterKeys, usersKeys);

// Cheat sheet
// queryKeys.users.list.queryKey          -> ['users', 'list']
// queryKeys.users.details(7).queryKey    -> ['users', 'details', 7]
// queryKeys.users._def                   -> ['users']  (whole module, for invalidation)`,
      header: 'src/lib/queryKeys.ts',
    },
    {
      title: 'Using the keys',
      description: 'Queries read a key, mutations invalidate it.',
      codeArr: [
        {
          header: 'query',
          code: `import { useQuery } from '@tanstack/react-query';
import { usersServices } from '@/modules/users/services';
import { queryKeys } from '@/lib/queryKeys';

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users.list.queryKey,
    queryFn: usersServices.getUsers,
  });
}`,
        },
        {
          header: 'mutation',
          code: `import { useMutation, useQueryClient } from '@tanstack/react-query';
import { usersServices } from '@/modules/users/services';
import { queryKeys } from '@/lib/queryKeys';

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateUserPayload) => usersServices.createUser(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.list.queryKey });
    },
  });
}`,
        },
      ],
    },
    {
      title: 'API Services',
      description:
        'API services contain the functions responsible for communicating with the backend. Each feature keeps its service methods inside its own module, while apiRoute() provides the endpoint and the shared api client handles the HTTP request.',
      howToUse:
        'Create service functions inside the feature services folder. Use apiRoute() to get the endpoint, the shared api client to make the request, and TypeScript types to define the request and response data.',
      code: `// src/modules/users/services/index.ts
import { api } from '@/lib/api/client';
import { apiRoute } from '@/lib/api/endpoints';

export const usersServices = {
  getUsers: async () => {
    const { data } = await api.get<ApiResponse<User[]>>(apiRoute('users.list'));
    return data;
  },
  createUser: async (payload: CreateUserPayload) => {
    const { data } = await api.post<ApiResponse<User>>(apiRoute('users.create'), payload);
    return data;
  },
};`,
      header: 'services/index.ts',
    },
  ],
};
