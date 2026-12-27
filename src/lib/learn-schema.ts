/** /learn/ 與 /courses/ 共用的 JSON-LD 片段。 */
import { withBase } from './url';

export const absoluteUrl = (site: URL | undefined, path: string): string =>
  `${site?.toString().replace(/\/$/, '') ?? ''}${withBase(path)}`;

export const breadcrumb = (site: URL | undefined, items: readonly (readonly [name: string, path: string])[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: absoluteUrl(site, path),
  })),
});
