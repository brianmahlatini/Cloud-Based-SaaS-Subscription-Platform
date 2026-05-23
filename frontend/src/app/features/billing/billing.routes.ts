import { Routes } from '@angular/router';
import { roleGuard } from '../../core/auth/auth.guard';
import { PlansComponent } from './plans/plans.component';
import { SubscriptionOverviewComponent } from './subscription-overview/subscription-overview.component';

export const billingRoutes: Routes = [
  { path: '', component: SubscriptionOverviewComponent },
  { path: 'plans', component: PlansComponent, canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
  { path: 'success', component: SubscriptionOverviewComponent },
  { path: 'cancelled', component: PlansComponent, canActivate: [roleGuard], data: { roles: ['ADMIN'] } },
];
