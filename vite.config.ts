import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import { generateLocaleTypes } from './scripts/generate-locale-types.ts';

// Matches files inside one of the named packages. Anchored to the package folder: a bare `/react/`
// would also match `@unovis/react/` and pull the whole chart library into the framework chunk.
const inPackages = (names: string): RegExp =>
  new RegExp(String.raw`[\\/]node_modules[\\/](?:${names})[\\/]`);

/**
 * Long-lived vendor chunks, so an app deploy keeps them cached. Rolldown puts the dependencies of
 * what a group captures into that group too, so the framework group has the highest priority:
 * it claims React before the form or UI groups can take it as one of their dependencies.
 */
const chunkGroups = [
  {
    name: (id: string) => {
      const locale = id.match(/[/\\]locales[/\\](en|ar)[/\\]/)?.[1];
      return locale ? `locale-${locale}` : null;
    },
    priority: 50,
  },
  {
    name: 'vendor-react',
    test: inPackages('react|react-dom|scheduler|react-router|zustand'),
    priority: 40,
  },
  {
    name: 'vendor-radix',
    test: inPackages(String.raw`radix-ui|@radix-ui[\\/][^\\/]+`),
    priority: 30,
  },
  { name: 'vendor-tanstack', test: inPackages(String.raw`@tanstack[\\/][^\\/]+`), priority: 30 },
  {
    name: 'vendor-form',
    test: inPackages(String.raw`react-hook-form|@hookform[\\/][^\\/]+|yup`),
    priority: 30,
  },
];

/**
 * Our own modules do nothing when imported except CSS, so a module none of whose exports is used
 * can be dropped. Without this, importing one thing from `@/components` would put every
 * component, the chart library and libphonenumber in the entry chunk.
 */
const srcHasNoSideEffects = (id: string): boolean | undefined =>
  /[\\/]src[\\/]/.test(id) && !/\.css$/.test(id) ? false : undefined;

/** Keeps `MessageSchema` in sync as English locale files are added or removed. */
const localeTypesPlugin = (): Plugin => ({
  name: 'locale-types',
  buildStart() {
    generateLocaleTypes();
  },
  configureServer(server) {
    const sync = (file: string) => {
      if (/[/\\]locales[/\\]en[/\\][^/\\]+\.json$/.test(file)) generateLocaleTypes();
    };
    server.watcher.on('add', sync).on('unlink', sync);
  },
});

/** `pnpm analyze` sets ANALYZE: the build then writes and opens a treemap of the bundle (stats.html). */
const analyzePlugins = (): Plugin[] =>
  process.env.ANALYZE
    ? [
        visualizer({
          filename: 'stats.html',
          gzipSize: true,
          brotliSize: true,
          open: true,
        }) as Plugin,
      ]
    : [];

export default defineConfig(() => {
  return {
    build: {
      outDir: 'dist',
      target: 'esnext',
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        treeshake: { moduleSideEffects: srcHasNoSideEffects },
        checks: {
          invalidAnnotation: false,
          pluginTimings: false,
        },
        output: {
          assetFileNames: 'project_assets/[name]-[hash][extname]',
          chunkFileNames: 'project_assets/[name]-[hash].js',
          entryFileNames: 'project_assets/[name]-[hash].js',
          codeSplitting: { groups: chunkGroups },
        },
      },
    },

    plugins: [localeTypesPlugin(), react(), tailwindcss(), ...analyzePlugins()],

    resolve: {
      alias: {
        '@/tests': fileURLToPath(new URL('./tests', import.meta.url)),
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  };
});
