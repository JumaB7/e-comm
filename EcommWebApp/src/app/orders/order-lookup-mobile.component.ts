import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusPillComponent } from 'ecomm-components';
import { OrderLookupBaseDirective } from './order-lookup-base.directive';

@Component({
  selector: 'app-order-lookup-mobile',
  imports: [RouterLink, StatusPillComponent],
  templateUrl: './order-lookup-mobile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderLookupMobileComponent extends OrderLookupBaseDirective {}
