package com.example.saas.billing.auth;

public record AuthenticatedUser(String email, String tenantId, String role) {
}
