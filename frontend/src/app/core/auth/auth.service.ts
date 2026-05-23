import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { ApiClientService } from '../api/api-client.service';

export type AppRole = 'ADMIN' | 'USER';

export interface AuthRequest {
  email: string;
  password: string;
  requestedRole?: AppRole;
}

export interface AuthResponse {
  accessToken: string;
  tenantId: string;
  email: string;
  role: AppRole;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(
    private readonly api: ApiClientService,
    private readonly router: Router,
  ) {}

  register(request: AuthRequest) {
    return this.api.post<AuthResponse, AuthRequest>('/auth/register', request).pipe(
      tap((response) => this.storeSession(response)),
    );
  }

  login(request: AuthRequest) {
    return this.api.post<AuthResponse, AuthRequest>('/auth/login', request).pipe(
      tap((response) => this.storeSession(response)),
    );
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('tenant_id');
    localStorage.removeItem('user_email');
    localStorage.removeItem('user_role');
    this.router.navigateByUrl('/auth/login');
  }

  isAuthenticated() {
    return Boolean(localStorage.getItem('access_token'));
  }

  currentRole(): AppRole | null {
    const role = localStorage.getItem('user_role');
    return role === 'ADMIN' || role === 'USER' ? role : null;
  }

  isAdmin() {
    return this.currentRole() === 'ADMIN';
  }

  dashboardUrl() {
    return this.isAdmin() ? '/admin-dashboard' : '/user-dashboard';
  }

  private storeSession(response: AuthResponse) {
    localStorage.setItem('access_token', response.accessToken);
    localStorage.setItem('tenant_id', response.tenantId);
    localStorage.setItem('user_email', response.email);
    localStorage.setItem('user_role', response.role);
  }
}
