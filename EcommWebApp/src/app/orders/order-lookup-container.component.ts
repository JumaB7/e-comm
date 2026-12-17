import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BreakpointDirective } from '../directives/breakpoint.directive';
import { OrderLookupDesktopComponent } from './order-lookup-desktop.component';
import { OrderLookupMobileComponent } from './order-lookup-mobile.component';

@Component({
  selector: 'app-order-lookup',
  imports: [BreakpointDirective, OrderLookupDesktopComponent, OrderLookupMobileComponent],
  template: `
    <app-order-lookup-desktop *appBreakpoint="'desktop'" />
    <app-order-lookup-mobile *appBreakpoint="'mobile'" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderLookupContainerComponent {}
