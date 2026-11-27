import type { PageKey } from '../../content';
import { pageModules } from '../../lib/pages';
import { useResource } from '../../lib/resource';

export function LazyPage({ pageKey }: { pageKey: PageKey }) {
  const Page = useResource(pageModules[pageKey]).default;
  return <Page />;
}
