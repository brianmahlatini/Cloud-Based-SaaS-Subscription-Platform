package com.example.saas.billing.usage;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public record UsageEventRequest(
        @NotBlank String idempotencyKey,
        @NotBlank String metric,
        @Min(1) long quantity,
        @NotNull Instant occurredAt
) {
}
