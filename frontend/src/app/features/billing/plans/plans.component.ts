import { Component } from '@angular/core';
import { BillingService } from '../billing.service';

const plans = [
  { name: 'Starter', price: '$29', stripePriceId: 'price_starter_replace_me' },
  { name: 'Growth', price: '$99', stripePriceId: 'price_growth_replace_me' },
  { name: 'Scale', price: '$249', stripePriceId: 'price_scale_replace_me' },
];

@Component({
  selector: 'app-plans',
  standalone: true,
  template: `
    <header class="toolbar">
      <div>
        <h2>Plans</h2>
        <p>Choose the subscription tier for this tenant.</p>
      </div>
    </header>

    <section class="grid">
      @for (plan of plans; track plan.stripePriceId) {
        <article class="card">
          <h3>{{ plan.name }}</h3>
          <strong>{{ plan.price }}/month</strong>
          <p>Includes tenant-scoped billing, metered usage, and team access controls.</p>
          <button class="button" type="button" (click)="checkout(plan.stripePriceId)">Subscribe</button>
        </article>
      }
    </section>
  `,
})
export class PlansComponent {
  protected readonly plans = plans;

  constructor(private readonly billingService: BillingService) {}

  checkout(stripePriceId: string) {
    this.billingService.startCheckout(stripePriceId).subscribe((response) => {
      window.location.href = response.checkoutUrl;
    });
  }
}
