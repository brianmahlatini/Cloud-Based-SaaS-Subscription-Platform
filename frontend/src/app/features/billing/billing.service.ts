import { Injectable } from '@angular/core';
import { ApiClientService } from '../../core/api/api-client.service';

export interface CheckoutResponse {
  checkoutUrl: string;
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  constructor(private readonly api: ApiClientService) {}

  startCheckout(stripePriceId: string) {
    return this.api.post<CheckoutResponse, { stripePriceId: string }>('/subscriptions/checkout', { stripePriceId });
  }
}
