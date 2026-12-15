import { RenderMode, ServerRoute } from '@angular/ssr';
import { helpPages } from './help/help-pages';

/**
 * Pages written to HTML at build time, so readers that do not run JavaScript
 * (search engines, link previews, Goby's website reader) see their text.
 * Only pages whose content is in the code are prerendered: products come
 * from the API, which does not exist at build time, so the shop and product
 * pages stay client-rendered.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: 'help/:page',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => Object.keys(helpPages).map((page) => ({ page })),
  },
  { path: '**', renderMode: RenderMode.Client },
];
