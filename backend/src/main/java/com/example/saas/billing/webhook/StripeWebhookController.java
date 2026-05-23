package com.example.saas.billing.webhook;

import com.example.saas.billing.config.StripeProperties;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.net.Webhook;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/webhooks/stripe")
public class StripeWebhookController {
    private final StripeProperties stripeProperties;
    private final StripeWebhookService webhookService;

    public StripeWebhookController(StripeProperties stripeProperties, StripeWebhookService webhookService) {
        this.stripeProperties = stripeProperties;
        this.webhookService = webhookService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void handle(@RequestBody String payload, @RequestHeader("Stripe-Signature") String signature) {
        try {
            Event event = Webhook.constructEvent(payload, signature, stripeProperties.webhookSecret());
            webhookService.handle(event);
        } catch (SignatureVerificationException exception) {
            throw new InvalidStripeSignatureException();
        }
    }
}
