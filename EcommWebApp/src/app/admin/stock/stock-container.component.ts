import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, effect, inject } from '@angular/core';
import { BreakpointDirective } from '../../directives/breakpoint.directive';
import { CatalogService } from '../../services/catalog.service';
import { StockDesktopComponent } from './stock-desktop.component';
import { StockMobileComponent } from './stock-mobile.component';
import { STOCK_DASHBOARD_COLLECTOR, takeStockDashboardReport } from './stock-dashboard-usage';

@Component({
  selector: 'app-stock',
  imports: [BreakpointDirective, StockDesktopComponent, StockMobileComponent],
  template: `
    <app-stock-desktop *appBreakpoint="'desktop'" />
    <app-stock-mobile *appBreakpoint="'mobile'" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockContainerComponent {
  private readonly catalog = inject(CatalogService);
  private readonly reportState = { reported: false };

  constructor() {
    const platformId = inject(PLATFORM_ID);
    const collector = inject(STOCK_DASHBOARD_COLLECTOR);
    effect(() => {
      if (!isPlatformBrowser(platformId)) {
        return;
      }
      const body = takeStockDashboardReport(
        this.reportState,
        this.catalog.ready(),
        this.catalog.products(),
      );
      if (body !== null) {
        collector.collect(body);
      }
    });
  }
}
