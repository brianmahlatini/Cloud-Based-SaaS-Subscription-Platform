import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="toolbar">
      <div>
        <h2>Admin Dashboard</h2>
        <p>Tenant billing, plans, usage, and access controls.</p>
      </div>
      <a class="button" routerLink="/billing/plans">Manage plans</a>
    </header>

    <section class="grid">
      <article class="card">
        <h3>Billing</h3>
        <strong>Plan controls enabled</strong>
        <p>Admins can manage subscription changes and checkout.</p>
      </article>
      <article class="card">
        <h3>Tenants</h3>
        <strong>Admin access</strong>
        <p>Admins can review tenant settings and ownership.</p>
      </article>
      <article class="card">
        <h3>Usage</h3>
        <strong>Visible</strong>
        <p>Admins can monitor tenant-scoped metering.</p>
      </article>
    </section>
  `,
})
export class AdminDashboardComponent {}
