import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-subscription-overview',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="toolbar">
      <div>
        <h2>Subscription</h2>
        <p>Current tenant billing status and plan controls.</p>
      </div>
      <a class="button" routerLink="/billing/plans">Change plan</a>
    </header>

    <section class="grid">
      <article class="card">
        <h3>Status</h3>
        <strong>Active</strong>
      </article>
      <article class="card">
        <h3>Billing cycle</h3>
        <strong>Monthly</strong>
      </article>
      <article class="card">
        <h3>Next invoice</h3>
        <strong>Synced from Stripe</strong>
      </article>
    </section>
  `,
})
export class SubscriptionOverviewComponent {}
