import { Component } from '@angular/core';

@Component({
  selector: 'app-usage-dashboard',
  standalone: true,
  template: `
    <header class="toolbar">
      <div>
        <h2>Usage</h2>
        <p>Tenant-scoped metering for billing and limits.</p>
      </div>
    </header>

    <section class="grid">
      <article class="card">
        <h3>API calls</h3>
        <strong>0</strong>
      </article>
      <article class="card">
        <h3>Seats</h3>
        <strong>0</strong>
      </article>
      <article class="card">
        <h3>Storage</h3>
        <strong>0 GB</strong>
      </article>
    </section>
  `,
})
export class UsageDashboardComponent {}
