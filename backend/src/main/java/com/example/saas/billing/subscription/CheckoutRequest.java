package com.example.saas.billing.subscription;

import jakarta.validation.constraints.NotBlank;

public record CheckoutRequest(@NotBlank String stripePriceId) {
}
