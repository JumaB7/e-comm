import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatusPillComponent } from 'ecomm-components';
import { OrderLookupBaseDirective } from './order-lookup-base.directive';

@Component({
  selector: 'app-order-lookup-desktop',
  imports: [RouterLink, StatusPillComponent],
  templateUrl: './order-lookup-desktop.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderLookupDesktopComponent extends OrderLookupBaseDirective {}
