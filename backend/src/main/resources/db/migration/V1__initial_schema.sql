CREATE TABLE tenants (
    id UUID PRIMARY KEY,
    name TEXT NOT NULL,
    stripe_customer_id TEXT UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    stripe_subscription_id TEXT NOT NULL UNIQUE,
    stripe_price_id TEXT NOT NULL,
    status TEXT NOT NULL,
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ
);

CREATE INDEX idx_subscriptions_tenant_id ON subscriptions(tenant_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);

CREATE TABLE tenant_memberships (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    user_id UUID NOT NULL,
    role TEXT NOT NULL
);

CREATE UNIQUE INDEX ux_tenant_memberships_tenant_user
    ON tenant_memberships(tenant_id, user_id);

CREATE INDEX idx_tenant_memberships_user_id
    ON tenant_memberships(user_id);

CREATE TABLE usage_events (
    id UUID PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    idempotency_key TEXT NOT NULL,
    metric TEXT NOT NULL,
    quantity BIGINT NOT NULL CHECK (quantity > 0),
    occurred_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX ux_usage_events_tenant_idempotency
    ON usage_events(tenant_id, idempotency_key);

CREATE INDEX idx_usage_events_tenant_metric_time
    ON usage_events(tenant_id, metric, occurred_at);
