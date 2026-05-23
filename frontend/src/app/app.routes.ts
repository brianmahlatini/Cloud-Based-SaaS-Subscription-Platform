import { Routes } from '@angular/router';
import { authGuard, dashboardRedirectGuard, roleGuard } from './core/auth/auth.guard';
import { ShellComponent } from './core/layout/shell.component';
import { AdminDashboardComponent } from './features/dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './features/dashboard/user-dashboard.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.authRoutes),
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'admin-dashboard',
        component: AdminDashboardComponent,
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'user-dashboard',
        component: UserDashboardComponent,
        canActivate: [roleGuard],
        data: { roles: ['USER'] },
      },
      {
        path: 'billing',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'USER'] },
        loadChildren: () => import('./features/billing/billing.routes').then((m) => m.billingRoutes),
      },
      {
        path: 'usage',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN', 'USER'] },
        loadChildren: () => import('./features/usage/usage.routes').then((m) => m.usageRoutes),
      },
      {
        path: 'tenants',
        canActivate: [roleGuard],
        data: { roles: ['ADMIN'] },
        loadChildren: () => import('./features/tenants/tenant.routes').then((m) => m.tenantRoutes),
      },
      {
        path: '',
        pathMatch: 'full',
        component: UserDashboardComponent,
        canActivate: [dashboardRedirectGuard],
      },
    ],
  },
];
