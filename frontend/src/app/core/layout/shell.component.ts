import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <main class="shell">
      <nav class="sidebar" aria-label="Primary">
        <h1>BillingOps</h1>
        <p class="sidebar-role">{{ authService.currentRole() === 'ADMIN' ? 'Admin access' : 'User access' }}</p>
        <a [routerLink]="authService.dashboardUrl()" routerLinkActive="active">
          {{ authService.currentRole() === 'ADMIN' ? 'Admin Dashboard' : 'User Dashboard' }}
        </a>
        <a routerLink="/billing" routerLinkActive="active">Subscription</a>
        <a routerLink="/usage" routerLinkActive="active">Usage</a>
        @if (authService.isAdmin()) {
          <a routerLink="/billing/plans" routerLinkActive="active">Plans</a>
          <a routerLink="/tenants" routerLinkActive="active">Tenants</a>
        }
        <button type="button" class="sidebar-action" (click)="logout()">Logout</button>
      </nav>
      <section class="content">
        <router-outlet />
      </section>
    </main>
  `,
})
export class ShellComponent {
  constructor(protected readonly authService: AuthService) {}

  logout() {
    this.authService.logout();
  }
}
