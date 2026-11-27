import { createBrowserRouter, redirect, type RouteObject } from 'react-router';
import { RootShell } from './components/layout/RootShell';
import { BootFallback } from './components/layout/Boot';
import { SiteLayout } from './components/layout/SiteLayout';
import { LazyPage } from './components/layout/LazyPage';
import { PageError } from './components/layout/PageError';
import SplashPage from './pages/splash/SplashPage';
import LanguagePage from './pages/language/LanguagePage';
import { langFromSlug, pageKeys, savedLanguageHome } from './lib/lang';
import { loadPage } from './lib/pages';

export function createAppRouter() {
  const pageRoutes = pageKeys.map(
    (key): RouteObject => ({
      path: key,
      loader: async ({ params }) => {
        const lang = langFromSlug(params.langSlug ?? '');
        if (lang) await loadPage(key, lang);
        return null;
      },
      element: <LazyPage pageKey={key} />,
      ErrorBoundary: PageError,
    }),
  );

  return createBrowserRouter([
    {
      path: '/',
      Component: RootShell,
      HydrateFallback: BootFallback,
      children: [
        {
          index: true,
          loader: () => {
            const home = savedLanguageHome();
            if (home) throw redirect(home);
            return null;
          },
          Component: SplashPage,
        },
        { path: 'language', Component: LanguagePage },
        {
          path: ':langSlug',
          loader: ({ params }) => {
            if (!langFromSlug(params.langSlug ?? '')) throw redirect('/language');
            return null;
          },
          Component: SiteLayout,
          children: [
            { index: true, loader: ({ params }) => redirect(`/${params.langSlug ?? 'english'}/home`) },
            ...pageRoutes,
            { path: '*', loader: () => redirect('/language') },
          ],
        },
        { path: '*', loader: () => redirect('/language') },
      ],
    },
  ]);
}
