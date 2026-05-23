package com.example.saas.billing.auth;

import java.util.UUID;

public record AuthResponse(
        String accessToken,
        UUID tenantId,
        String email,
        AppRole role
) {
}
