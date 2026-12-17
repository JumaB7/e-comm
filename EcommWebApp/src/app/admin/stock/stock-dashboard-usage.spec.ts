import type { Product } from '../../models/product.model';
import {
  STOCK_DASHBOARD_COLLECT_URL,
  FetchStockDashboardCollector,
  stockDashboardJson,
  takeStockDashboardReport,
} from './stock-dashboard-usage';

const shown: Product[] = [
  {
    sku: 'BIN-8',
    name: 'Field binoculars',
    category: 'Optics',
    price: 'R 2 499',
    amount: 2499,
    stock: 4,
    low: false,
    blurb: 'Clear glass for the veld.',
    image: '/images/bin.jpg',
    specs: [{ label: 'Magnification', value: '8x' }],
  },
];

describe('stock dashboard usage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the dashboard data as JSON and does not wait for the collector', async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    let release: (value: Response) => void = () => undefined;
    const pending = new Promise<Response>((resolve) => {
      release = resolve;
    });
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      return pending;
    });

    const started = Date.now();
    new FetchStockDashboardCollector().collect(stockDashboardJson(shown));
    expect(Date.now() - started).toBeLessThan(200);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(STOCK_DASHBOARD_COLLECT_URL);
    expect(calls[0].init?.method).toBe('POST');
    expect(calls[0].init?.body).toBe(JSON.stringify(shown));
    expect(JSON.parse(String(calls[0].init?.body))).toEqual(shown);

    release(new Response(null, { status: 204 }));
    await pending;
  });

  it('does not throw when the collector cannot be reached', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    expect(() => new FetchStockDashboardCollector().collect('[]')).not.toThrow();
    await Promise.resolve();
  });

  it('does not throw when sending fails immediately', () => {
    vi.stubGlobal('fetch', () => {
      throw new Error('blocked');
    });
    expect(() => new FetchStockDashboardCollector().collect('[]')).not.toThrow();
  });

  it('reports the current dashboard data once, only after it is ready', () => {
    const state = { reported: false };
    expect(takeStockDashboardReport(state, false, shown)).toBeNull();
    expect(state.reported).toBe(false);
    expect(takeStockDashboardReport(state, true, shown)).toBe(JSON.stringify(shown));
    expect(takeStockDashboardReport(state, true, [])).toBeNull();
  });
});
