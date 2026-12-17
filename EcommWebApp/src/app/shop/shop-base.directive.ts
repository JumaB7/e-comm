import { Directive, PLATFORM_ID, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { isPlatformBrowser } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { CatalogService } from '../services/catalog.service';
import { PRODUCT_LIST_COLLECTOR, takeProductListReport } from './product-list-usage';

@Directive()
export class ShopPageBaseDirective {
  private readonly catalog = inject(CatalogService);
  private readonly reportState = { reported: false };
  readonly filters = [
    { label: 'ALL', category: '' },
    { label: 'OPTICS', category: 'Optics' },
    { label: 'APPAREL', category: 'Apparel' },
    { label: 'KNIVES', category: 'Knives' },
    { label: 'CAMP', category: 'Camp' },
    { label: 'PACKS', category: 'Packs' },
  ];
  readonly category = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map((params) => params.get('category') ?? '')),
    { initialValue: '' },
  );
  readonly visible = computed(() => {
    const category = this.category();
    const query = this.catalog.search().trim().toLowerCase();
    return this.catalog.products().filter((product) => {
      const categoryMatches = !category || product.category === category;
      const queryMatches =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return categoryMatches && queryMatches;
    });
  });
  readonly countLabel = computed(() => `${this.visible().length} products`);

  constructor() {
    const platformId = inject(PLATFORM_ID);
    const collector = inject(PRODUCT_LIST_COLLECTOR);
    effect(() => {
      if (!isPlatformBrowser(platformId)) {
        return;
      }
      const body = takeProductListReport(this.reportState, this.catalog.ready(), this.visible());
      if (body !== null) {
        collector.collect(body);
      }
    });
  }
}
