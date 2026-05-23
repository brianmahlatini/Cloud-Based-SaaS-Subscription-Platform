package com.example.saas.billing.subscription;

import com.example.saas.billing.config.StripeProperties;
import com.example.saas.billing.tenant.TenantContext;
import com.stripe.exception.StripeException;
import com.stripe.model.checkout.Session;
import com.stripe.param.checkout.SessionCreateParams;
import org.springframework.stereotype.Service;

@Service
public class SubscriptionService {
    private final StripeProperties stripeProperties;

    public SubscriptionService(StripeProperties stripeProperties) {
        this.stripeProperties = stripeProperties;
    }

    public CheckoutResponse createCheckoutSession(CheckoutRequest request) {
        try {
            SessionCreateParams params = SessionCreateParams.builder()
                    .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
                    .setSuccessUrl(stripeProperties.successUrl())
                    .setCancelUrl(stripeProperties.cancelUrl())
                    .putMetadata("tenant_id", TenantContext.getRequiredTenantId().toString())
                    .addLineItem(SessionCreateParams.LineItem.builder()
                            .setPrice(request.stripePriceId())
                            .setQuantity(1L)
                            .build())
                    .build();

            Session session = Session.create(params);
            return new CheckoutResponse(session.getUrl());
        } catch (StripeException exception) {
            throw new IllegalStateException("Unable to create Stripe Checkout Session", exception);
        }
    }
}
