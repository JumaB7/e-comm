import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ShopOrder } from '../models/order.model';
import { CatalogService } from '../services/catalog.service';
import { OrderLookupDesktopComponent } from './order-lookup-desktop.component';
import { routes } from '../app.routes';

const sample: ShopOrder = {
  id: 'VS-1042',
  customer: 'A. Hunter',
  email: 'a@example.com',
  phone: '0820000000',
  address: '12 Veld Road, Kimberley',
  total: 'R 1 250',
  status: 'Paid',
  tone: 'paid',
  fulfilment: 'To pack',
  fulfilmentNote: '',
  reference: '',
  paidDetail: '',
  paymentNote: '',
  deliveryNote: '',
  lines: ['Binoculars × 1'],
  placed: '17 Dec 2026',
  delivery: 'courier',
  tracking: '',
  fulfilmentTone: 'paid',
  alert: '',
  queue: 'pack',
};

describe('order lookup page', () => {
  it('opens /orders/{orderId} without signing in', () => {
    const route = routes
      .find((item) => item.path === '')
      ?.children?.find((item) => item.path === 'orders/:orderId');
    expect(route?.canActivate).toBeUndefined();
  });

  it('shows items, total, delivery address and status for that id', async () => {
    const catalog = {
      lookupOrder: signal(sample),
      lookupOrderReady: signal(true),
      loadLookupOrder: () => undefined,
    };
    await TestBed.configureTestingModule({
      imports: [OrderLookupDesktopComponent],
      providers: [
        provideRouter([]),
        { provide: CatalogService, useValue: catalog },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ orderId: 'VS-1042' })) },
        },
      ],
    }).compileComponents();
    const fixture: ComponentFixture<OrderLookupDesktopComponent> = TestBed.createComponent(
      OrderLookupDesktopComponent,
    );
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Binoculars × 1');
    expect(text).toContain('R 1 250');
    expect(text).toContain('12 Veld Road, Kimberley');
    expect(text).toContain('Paid');
    expect(text).toContain('VS-1042');
  });
});
