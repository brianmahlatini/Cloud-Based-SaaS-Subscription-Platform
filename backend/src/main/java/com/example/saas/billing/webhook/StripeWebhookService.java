package com.example.saas.billing.webhook;

import com.stripe.model.Event;
import org.springframework.stereotype.Service;

@Service
public class StripeWebhookService {
    public void handle(Event event) {
        switch (event.getType()) {
            case "checkout.session.completed",
                 "customer.subscription.created",
                 "customer.subscription.updated",
                 "customer.subscription.deleted" -> synchronizeSubscription(event);
            case "invoice.paid",
                 "invoice.payment_failed" -> synchronizeInvoiceState(event);
            default -> {
                // Stripe may send events this service does not need.
            }
        }
    }

    private void synchronizeSubscription(Event event) {
        // Persist subscription state from Stripe after expanding event payloads in the service layer.
    }

    private void synchronizeInvoiceState(Event event) {
        // Persist invoice/payment health for billing dashboards and access decisions.
    }
}
