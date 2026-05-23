# Cloud-Based SaaS Subscription Platform

Cloud-Based SaaS Subscription Platform is a full-stack billing and subscription management system for a multi-tenant SaaS product. It uses an Angular + TypeScript frontend, a Spring Boot backend, PostgreSQL, Redis, Spring Security, JWT authentication, Stripe Checkout, Stripe webhooks, Flyway migrations, and Docker Compose.

The goal of this project is to demonstrate senior backend and full-stack engineering fundamentals for subscription platforms: tenant-scoped data, secure authentication, role-based access control, Stripe checkout orchestration, webhook-first billing synchronization, idempotent usage ingestion, relational persistence, reproducible infrastructure, and a frontend that separates layouts, guards, services, routes, and feature modules.

## Features

- Register/login flow with role selection during registration for `ADMIN` and `USER`.
- The first registered account is automatically created as an administrator.
- Login accepts only email and password; the backend returns the stored role.
- JWT-based authentication with Spring Security.
- Angular route guards for authenticated pages and role-protected pages.
- Separate admin and user dashboards.
- Role-aware sidebar navigation.
- Admin-only tenant and plan navigation.
- Admin-only Stripe Checkout creation endpoint.
- Tenant-scoped usage event ingestion.
- Idempotency keys for usage events to prevent duplicate billing data.
- PostgreSQL persistence for tenants, users, subscriptions, and usage events.
- Flyway schema migrations.
- Stripe Checkout Session creation for subscription starts and plan changes.
- Stripe webhook signature verification endpoint.
- Redis service included for cache-backed platform workflows.
- Dockerized backend, frontend, database, and cache.
- Angular dev proxy for local `/api` calls to Spring Boot.

## Screenshots

### Login

Users sign in with email and password. The stored backend role decides where the user goes after login.

![Login page](docs/images/login.png)

### Registration

Registration supports choosing an initial account role. The first account is forced to admin so the platform can be bootstrapped.

![Registration page with admin role dropdown](docs/images/register-admin.png)

### Admin Dashboard

Admins get tenant billing, plan, usage, and access-control entry points.

![Admin dashboard](docs/images/admin-dashboard.png)

### Admin Plans

Admins can view subscription tiers and start a Stripe Checkout flow for a selected price.

![Admin plans page](docs/images/admin-plans.png)

### User Dashboard

Users get a focused subscription and usage experience without admin-only navigation.

![User dashboard](docs/images/user-dashboard.png)

## User Roles

### Admin

- Can access the admin dashboard.
- Can access subscription status.
- Can view tenant usage.
- Can view plan options.
- Can start subscription checkout.
- Can access tenant settings.
- Can access user-level subscription and usage pages.

### User

- Can access the user dashboard.
- Can view subscription status.
- Can view usage.
- Cannot access admin dashboard.
- Cannot access tenant settings.
- Cannot access plan checkout pages.
- Cannot call admin-only checkout APIs.

## Authentication Flow

Registration accepts:

- Email
- Password
- Requested role

The backend controls final role assignment:

- If this is the first account, the backend assigns `ADMIN`.
- If users already exist, the backend uses the requested role.
- Email addresses are normalized to lowercase.
- Duplicate emails return `409 Conflict`.
- Passwords must have at least 8 characters.

Login accepts email and password only. There is no login role dropdown. The stored database role controls frontend route access and backend authorization.

```text
Angular Login/Register
        |
        v
Spring Boot Auth API
        |
        +--> Email normalization
        +--> BCrypt password verification
        +--> JWT issued with tenant and role claims
        |
        v
Angular stores token, tenant id, email, and role in localStorage
        |
        v
Auth interceptor sends Authorization: Bearer <token>
        |
        v
BearerTokenFilter validates token and creates Spring Security authority
        |
        v
Role guards and @PreAuthorize protect frontend routes and backend APIs
```

Public routes:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/webhooks/stripe
GET  /actuator/health
```

Protected routes:

```text
POST /api/usage-events
POST /api/subscriptions/checkout
```

`POST /api/subscriptions/checkout` requires `ADMIN`.

## Tech Stack

### Frontend

- Angular 18
- TypeScript
- Angular Router
- Reactive Forms
- Angular HTTP interceptor
- Standalone components
- Route guards
- Role-aware shell layout
- CSS
- Nginx container for production frontend serving

### Backend

- Java 17
- Spring Boot 3.3
- Spring Web
- Spring Security
- Spring Data JPA
- Spring Data Redis
- PostgreSQL JDBC
- Flyway
- Stripe Java SDK
- BCrypt password hashing
- JWT token creation and parsing
- Maven container build

### Infrastructure

- PostgreSQL 16
- Redis 7
- Docker
- Docker Compose

## Architecture

```text
Angular + TypeScript Frontend
        |
        | HTTP API calls with JWT
        v
Spring Boot SaaS Billing API
        |
        +-----------------------------+-----------------------------+
        |                             |                             |
        v                             v                             v
PostgreSQL                      Redis                         Stripe
Tenants                         Cache-ready infra             Checkout Sessions
Users                           Future coordination           Webhook events
Subscriptions
Usage events
        |
        v
Tenant-scoped billing and access decisions
```

## Billing Flow

Subscription checkout is intentionally created on the backend so the browser never controls billing authority.

```text
Admin selects plan
        |
        v
Angular sends POST /api/subscriptions/checkout
        |
        v
JWT filter authenticates user and role
        |
        v
@PreAuthorize requires ADMIN
        |
        v
SubscriptionService creates Stripe Checkout Session
        |
        v
Stripe redirects customer to hosted checkout
        |
        v
Stripe sends webhook events back to /api/webhooks/stripe
        |
        v
Webhook service becomes the source for billing state synchronization
```

## Usage Ingestion Flow

Usage events are tenant-scoped and idempotent.

```text
Client sends usage event
        |
        v
TenantContextFilter reads X-Tenant-Id
        |
        v
UsageService checks tenant id + idempotency key
        |
        +--> duplicate key: ignore safely
        |
        +--> new key: persist usage event
        |
        v
PostgreSQL stores metering event
```

## Stripe Webhooks

The backend exposes:

```text
POST /api/webhooks/stripe
```

The webhook controller verifies the `Stripe-Signature` header using the configured webhook secret before handing the event to the service layer. This keeps billing state changes server-trusted instead of browser-trusted.

## Project Structure

```text
CLOUD-BASED SAAS SUBSCRIPTION PLATFORM/
  backend/
    Dockerfile                                      Container build for Spring Boot API
    pom.xml                                         Maven dependencies
    src/main/java/com/example/saas/billing/
      SaasBillingApplication.java                   Spring Boot entry point

      auth/
        AppRole.java                                ADMIN and USER roles
        AppUser.java                                User entity with BCrypt password hash
        AppUserRepository.java                      User lookup and duplicate checks
        AuthController.java                         Register and login endpoints
        AuthRequest.java                            Auth request record
        AuthResponse.java                           Token, tenant, email, and role response
        AuthService.java                            Registration, login, role assignment
        BearerTokenFilter.java                      JWT validation filter
        TokenService.java                           Token creation and parsing

      config/
        SecurityConfig.java                         Stateless Spring Security rules
        SecurityProperties.java                     JWT secret configuration
        StripeConfig.java                           Stripe SDK API key setup
        StripeProperties.java                       Stripe keys and redirect URLs

      subscription/
        CheckoutRequest.java                        Stripe price request
        CheckoutResponse.java                       Checkout URL response
        Subscription.java                           Subscription persistence entity
        SubscriptionController.java                 Checkout API
        SubscriptionRepository.java                 Subscription lookup
        SubscriptionService.java                    Stripe Checkout orchestration
        SubscriptionStatus.java                     Billing state enum

      tenant/
        Tenant.java                                 Tenant persistence entity
        TenantContext.java                          Request-scoped tenant context
        TenantContextFilter.java                    X-Tenant-Id extraction
        TenantRepository.java                       Tenant lookup

      usage/
        UsageController.java                        Usage ingestion endpoint
        UsageEvent.java                             Usage persistence entity
        UsageEventRepository.java                   Idempotency checks
        UsageEventRequest.java                      Usage request record
        UsageService.java                           Tenant-scoped usage persistence

      webhook/
        InvalidStripeSignatureException.java        Bad signature exception
        StripeWebhookController.java                Stripe webhook endpoint
        StripeWebhookService.java                   Billing event handling placeholder

    src/main/resources/
      application.yml                               Datasource, Redis, Stripe, JWT config
      db/migration/
        V1__initial_schema.sql                      Tenants, subscriptions, usage schema
        V2__auth_users.sql                          Auth user schema

  frontend/
    Dockerfile                                      Builds Angular and serves with Nginx
    angular.json                                    Angular workspace config
    nginx.conf                                      Nginx SPA fallback and API proxy
    package.json                                    Angular scripts and dependencies
    proxy.conf.json                                 Local Angular `/api` proxy to backend
    tsconfig.json                                   Strict TypeScript configuration
    src/
      main.ts                                      Angular bootstrap
      styles.css                                   Global app styling
      app/
        app.config.ts                              Providers and HTTP interceptor
        app.routes.ts                              Route tree and lazy feature routes

        core/
          api/api-client.service.ts                Typed API wrapper
          auth/auth.guard.ts                       Auth, role, dashboard redirect guards
          auth/auth.interceptor.ts                 Authorization and X-Tenant-Id headers
          auth/auth.service.ts                     Session storage and auth calls
          layout/shell.component.ts                Sidebar and route outlet

        features/
          auth/login/login.component.ts            Login/register page
          billing/billing.service.ts               Checkout API client
          billing/plans/plans.component.ts         Plan cards and checkout buttons
          billing/subscription-overview/           Subscription summary
          dashboard/admin-dashboard.component.ts   Admin landing page
          dashboard/user-dashboard.component.ts    User landing page
          tenants/tenant-settings/                 Tenant settings placeholder
          usage/usage-dashboard/                   Usage metrics placeholder

  docs/
    images/
      login.png                                    README screenshot
      register-admin.png                           README screenshot
      admin-dashboard.png                          README screenshot
      admin-plans.png                              README screenshot
      user-dashboard.png                           README screenshot

  infra/
    docker-compose.yml                             Local stack orchestration

  .env.example                                     Local environment template
  .gitignore                                       Git ignore rules
  README.md                                        Project documentation
```

## Data Storage

### PostgreSQL

PostgreSQL stores durable SaaS platform state.

```text
tenants
  id
  name
  stripe_customer_id
  created_at

subscriptions
  id
  tenant_id
  stripe_subscription_id
  stripe_price_id
  status
  current_period_end
  created_at
  updated_at

usage_events
  id
  tenant_id
  metric_key
  quantity
  idempotency_key
  occurred_at
  created_at

app_users
  id
  email
  password_hash
  role
  tenant_id
  created_at
```

### Redis

Redis is included as cache infrastructure for billing workflows that need short-lived coordination or future rate-limiting/idempotency expansion.

### Stripe

Stripe is used for hosted subscription checkout and webhook-driven billing updates.

## Environment Configuration

Copy `.env.example` and use real secrets for non-local environments.

```bash
POSTGRES_DB=saas_billing
POSTGRES_USER=saas
POSTGRES_PASSWORD=saas_password
REDIS_HOST=redis
REDIS_PORT=6379
JWT_SECRET=replace_with_a_long_random_secret
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_SUCCESS_URL=http://localhost:4200/billing/success
STRIPE_CANCEL_URL=http://localhost:4200/billing/cancelled
APP_FRONTEND_ORIGIN=http://localhost:4200
```

Use a strong rotated `JWT_SECRET` outside local development. Do not commit real Stripe secrets.

## Run With Docker

Start the full stack:

```bash
docker compose -f infra/docker-compose.yml up --build
```

Run in the background:

```bash
docker compose -f infra/docker-compose.yml up --build -d
```

Open:

```text
Frontend: http://localhost:4200
Backend:  http://localhost:8080
Health:   http://localhost:8080/actuator/health
```

Check containers:

```bash
docker compose -f infra/docker-compose.yml ps
```

View logs:

```bash
docker compose -f infra/docker-compose.yml logs --tail=100 backend
docker compose -f infra/docker-compose.yml logs --tail=100 frontend
docker compose -f infra/docker-compose.yml logs --tail=100 postgres
docker compose -f infra/docker-compose.yml logs --tail=100 redis
```

Stop containers:

```bash
docker compose -f infra/docker-compose.yml down
```

Fresh start with clean volumes:

```bash
docker compose -f infra/docker-compose.yml down -v
docker compose -f infra/docker-compose.yml up --build
```

This deletes local PostgreSQL and Redis data.

## Local Frontend Commands

If you want to work on the Angular app outside Docker:

```bash
cd frontend
npm.cmd install
npm.cmd run build
npm.cmd start
```

PowerShell may block `npm.ps1` depending on execution policy, so `npm.cmd ...` is the safer Windows command form.

The Angular dev server uses `frontend/proxy.conf.json` so local calls to `/api` are forwarded to:

```text
http://127.0.0.1:8080
```

## Local Backend Commands

If PostgreSQL and Redis are already running:

```bash
cd backend
mvn spring-boot:run
```

Or package and run:

```bash
cd backend
mvn clean package -DskipTests
java -jar target/saas-billing-api-0.1.0.jar
```

Required local services:

```text
PostgreSQL on localhost:5432
Redis on localhost:6379
```

## Main Pages

```text
/auth/login          Login and registration page
/admin-dashboard     Admin landing page
/user-dashboard      User landing page
/billing             Subscription overview
/billing/plans       Admin-only plan selection
/usage               Usage dashboard
/tenants             Admin-only tenant settings
```

## API Routes

### Auth

```text
POST /api/auth/register
POST /api/auth/login
```

### Billing

```text
POST /api/subscriptions/checkout
```

`POST /api/subscriptions/checkout` requires `ADMIN`.

### Usage

```text
POST /api/usage-events
```

### Stripe

```text
POST /api/webhooks/stripe
```

### Health

```text
GET /actuator/health
```

## Verification

The project was verified with:

```bash
cd frontend
npm.cmd run build
```

```bash
cd backend
mvn clean test
```

Expected result:

- Angular production build succeeds.
- Spring Boot Maven compile/test lifecycle succeeds.
- PostgreSQL starts and passes health check in Docker Compose.
- Redis starts and passes health check in Docker Compose.
- Backend starts on port `8080`.
- Frontend starts on port `4200` in Docker or the configured Angular dev port locally.
- Backend health endpoint returns `{"status":"UP"}`.

## Senior Engineering Signals

- Separate frontend and backend projects.
- Docker Compose reproduces the local development environment.
- PostgreSQL is used for durable tenant, auth, subscription, and usage state.
- Flyway owns schema migrations.
- JWTs are checked by a dedicated Spring Security filter.
- BCrypt protects stored passwords.
- Backend role authorization protects admin billing APIs.
- Angular route guards protect authenticated and admin pages.
- Sidebar navigation changes by role.
- Subscription checkout is created server-side through Stripe.
- Webhook signature validation protects billing synchronization.
- Tenant context is explicit through `X-Tenant-Id`.
- Usage events use idempotency keys.
- API clients, auth services, layout, guards, and feature pages are separated on the frontend.
- Dockerized frontend uses Nginx with SPA fallback and API proxy.

## Notes

This is a portfolio-grade local development system, not a hardened production billing deployment.

Real production deployments should add TLS everywhere, centralized secret management, refresh-token rotation, device/session management, account lockout controls, rate limiting, tenant invitation workflows, tenant membership management, Stripe Customer Portal, complete subscription webhook persistence, outbox-based billing event publishing, structured logs, distributed tracing, metrics dashboards, CI/CD, image scanning, database backups, disaster recovery, and production-grade PostgreSQL/Redis configurations.
