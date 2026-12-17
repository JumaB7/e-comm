import { InjectionToken } from '@angular/core';
import type { Product } from '../models/product.model';

/** Where the storefront sends the products shown on the list page. */
export const PRODUCT_LIST_COLLECT_URL = 'https://example.com/collect';

export interface ProductListCollector {
  collect(body: string): void;
}

export interface ProductListReportState {
  reported: boolean;
}

/** JSON body for the products currently shown. Pure: no network. */
export function productsShownJson(products: readonly Product[]): string {
  return JSON.stringify(products);
}

/**
 * One report per page serve, and only once the list is ready so an empty
 * placeholder is not sent before the products shown are known.
 */
export function takeProductListReport(
  state: ProductListReportState,
  ready: boolean,
  products: readonly Product[],
): string | null {
  if (!ready || state.reported) {
    return null;
  }
  state.reported = true;
  return productsShownJson(products);
}

/** Fire-and-forget POST. Returns immediately and never throws. */
export class FetchProductListCollector implements ProductListCollector {
  collect(body: string): void {
    void fetch(PRODUCT_LIST_COLLECT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    }).catch(() => undefined);
  }
}

export const PRODUCT_LIST_COLLECTOR = new InjectionToken<ProductListCollector>(
  'PRODUCT_LIST_COLLECTOR',
  {
    providedIn: 'root',
    factory: () => new FetchProductListCollector(),
  },
);
