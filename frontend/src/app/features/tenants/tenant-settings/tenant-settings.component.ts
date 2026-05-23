import { Component } from '@angular/core';

@Component({
  selector: 'app-tenant-settings',
  standalone: true,
  template: `
    <header class="toolbar">
      <div>
        <h2>Tenants</h2>
        <p>Organization profile, roles, and billing ownership.</p>
      </div>
    </header>

    <section class="card">
      <h3>Role model</h3>
      <p>Owner, Admin, Billing Manager, and Member roles belong here.</p>
    </section>
  `,
})
export class TenantSettingsComponent {}
