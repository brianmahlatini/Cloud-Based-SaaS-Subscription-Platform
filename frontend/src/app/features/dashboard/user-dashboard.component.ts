import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="toolbar">
      <div>
        <h2>User Dashboard</h2>
        <p>Your subscription status and usage activity.</p>
      </div>
      <a class="button" routerLink="/usage">View usage</a>
    </header>

    <section class="grid">
      <article class="card">
        <h3>Subscription</h3>
        <strong>View only</strong>
        <p>Users can see the current tenant subscription status.</p>
      </article>
      <article class="card">
        <h3>Usage</h3>
        <strong>Available</strong>
        <p>Users can review tenant-scoped usage metrics.</p>
      </article>
      <article class="card">
        <h3>Access</h3>
        <strong>User role</strong>
        <p>Admin-only tenant and plan controls are hidden.</p>
      </article>
    </section>
  `,
})
export class UserDashboardComponent {}
