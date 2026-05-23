package com.example.saas.billing.usage;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "usage_events")
public class UsageEvent {
    @Id
    private UUID id;

    @Column(name = "tenant_id", nullable = false)
    private UUID tenantId;

    @Column(name = "idempotency_key", nullable = false)
    private String idempotencyKey;

    @Column(nullable = false)
    private String metric;

    @Column(nullable = false)
    private long quantity;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;

    protected UsageEvent() {
    }

    public UsageEvent(UUID id, UUID tenantId, String idempotencyKey, String metric, long quantity, Instant occurredAt) {
        this.id = id;
        this.tenantId = tenantId;
        this.idempotencyKey = idempotencyKey;
        this.metric = metric;
        this.quantity = quantity;
        this.occurredAt = occurredAt;
    }
}
