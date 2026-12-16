import { effect, inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { CatalogService } from './catalog.service';
import { categoryLabel, pageTitle, SHOP_NAME } from './page-title';

@Injectable({ providedIn: 'root' })
export class PageTitleService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogService);

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.apply());
    effect(() => {
      this.catalog.products();
      this.catalog.ready();
      this.apply();
    });
    this.apply();
  }

  private apply(): void {
    const parsed = this.router.parseUrl(this.router.url);
    const path =
      parsed.root.children['primary']?.segments.map((segment) => segment.path).join('/') ?? '';
    if (path.startsWith('product/')) {
      const sku = decodeSku(path.slice('product/'.length));
      const product = this.catalog.find(sku);
      if (product) {
        this.set(pageTitle(product.name), product.blurb);
        return;
      }
      this.set(SHOP_NAME, '');
      return;
    }

    if (path === 'shop') {
      const category = categoryLabel(
        typeof parsed.queryParams['category'] === 'string' ? parsed.queryParams['category'] : '',
      );
      if (category) {
        this.set(pageTitle(category), '');
        return;
      }
    }

    this.set(SHOP_NAME, '');
  }

  private set(title: string, description: string): void {
    this.title.setTitle(title);
    const content = description.trim();
    this.meta.updateTag({ property: 'og:title', content: title });
    if (content) {
      this.meta.updateTag({ name: 'description', content });
      this.meta.updateTag({ property: 'og:description', content });
      return;
    }
    this.meta.removeTag('name="description"');
    this.meta.removeTag('property="og:description"');
  }
}

function decodeSku(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
