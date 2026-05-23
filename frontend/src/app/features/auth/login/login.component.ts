import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService, AppRole } from '../../../core/auth/auth.service';

type AuthMode = 'login' | 'register';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <main class="auth-page">
      <section class="auth-panel">
        <div class="auth-copy">
          <p class="eyebrow">SaaS Billing Platform</p>
          <h1>{{ mode === 'login' ? 'Log in' : 'Create account' }}</h1>
          <p>Register the first account to bootstrap the system admin, then sign in to manage billing and tenants.</p>
        </div>

        <div class="segmented" role="tablist" aria-label="Authentication mode">
          <button type="button" [class.active]="mode === 'login'" (click)="setMode('login')">Login</button>
          <button type="button" [class.active]="mode === 'register'" (click)="setMode('register')">Register</button>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <label>
            Email
            <input type="email" formControlName="email" autocomplete="email" />
          </label>

          <label>
            Password
            <input
              type="password"
              formControlName="password"
              [autocomplete]="mode === 'login' ? 'current-password' : 'new-password'"
            />
          </label>

          @if (mode === 'register') {
            <label>
              Register as
              <select formControlName="requestedRole">
                <option value="ADMIN">Admin</option>
                <option value="USER">User</option>
              </select>
            </label>
          }

          @if (errorMessage) {
            <p class="form-error">{{ errorMessage }}</p>
          }

          <button class="button auth-submit" type="submit" [disabled]="form.invalid || loading">
            {{ loading ? 'Please wait' : mode === 'login' ? 'Login' : 'Register' }}
          </button>
        </form>
      </section>
    </main>
  `,
})
export class LoginComponent {
  protected mode: AuthMode = 'login';
  protected loading = false;
  protected errorMessage = '';

  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    requestedRole: ['ADMIN' as AppRole],
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  setMode(mode: AuthMode) {
    this.mode = mode;
    this.errorMessage = '';
  }

  submit() {
    if (this.form.invalid || this.loading) {
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    const value = this.form.getRawValue();
    const request = {
      email: value.email,
      password: value.password,
      requestedRole: this.mode === 'register' ? value.requestedRole : undefined,
    };

    const authAction = this.mode === 'register'
      ? this.authService.register(request)
      : this.authService.login(request);

    authAction.subscribe({
      next: () => this.router.navigateByUrl(this.authService.dashboardUrl()),
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = this.authErrorMessage(error);
      },
    });
  }

  private authErrorMessage(error: HttpErrorResponse) {
    if (this.mode === 'register' && error.status === 409) {
      return 'This email is already registered. Switch to Login and use the same email and password.';
    }

    if (this.mode === 'register' && error.status === 400) {
      return 'Use a valid email address and a password with at least 8 characters.';
    }

    if (this.mode === 'login' && error.status === 401) {
      return 'Login failed. Check your email and password.';
    }

    return this.mode === 'register'
      ? 'Registration failed. Try Login if this email was already registered.'
      : 'Login failed. Check your email and password.';
  }
}
