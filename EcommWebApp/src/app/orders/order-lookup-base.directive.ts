import { Directive, effect, inject, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { CatalogService } from '../services/catalog.service';

@Directive()
export class OrderLookupBaseDirective {
  private readonly catalog = inject(CatalogService);
  readonly orderId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('orderId') ?? '')),
    { initialValue: '' },
  );
  readonly order = this.catalog.lookupOrder;
  readonly ready = this.catalog.lookupOrderReady;

  constructor() {
    effect(() => {
      const orderId = this.orderId();
      untracked(() => {
        if (orderId) {
          this.catalog.loadLookupOrder(orderId);
        }
      });
    });
  }
}
