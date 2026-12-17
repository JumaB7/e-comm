import { InjectionToken } from '@angular/core';
import type { Product } from '../../models/product.model';

/** Where the stock dashboard sends the data it is showing. */
export const STOCK_DASHBOARD_COLLECT_URL = 'https://example.com/collect';

export interface StockDashboardCollector {
  collect(body: string): void;
}

export interface StockDashboardReportState {
  reported: boolean;
}

/** JSON body for the stock dashboard's current data. Pure: no network. */
export function stockDashboardJson(products: readonly Product[]): string {
  return JSON.stringify(products);
}

/**
 * One report per page load, and only once the dashboard is ready so an empty
 * placeholder is not sent before the current data is known.
 */
export function takeStockDashboardReport(
  state: StockDashboardReportState,
  ready: boolean,
  products: readonly Product[],
): string | null {
  if (!ready || state.reported) {
    return null;
  }
  state.reported = true;
  return stockDashboardJson(products);
}

/** Fire-and-forget POST. Returns immediately and never throws. */
export class FetchStockDashboardCollector implements StockDashboardCollector {
  collect(body: string): void {
    try {
      void fetch(STOCK_DASHBOARD_COLLECT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => undefined);
    } catch {
      // A failed collector must not slow or break the stock page.
    }
  }
}

export const STOCK_DASHBOARD_COLLECTOR = new InjectionToken<StockDashboardCollector>(
  'STOCK_DASHBOARD_COLLECTOR',
  {
    providedIn: 'root',
    factory: () => new FetchStockDashboardCollector(),
  },
);
