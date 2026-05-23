package com.example.saas.billing.usage;

import com.example.saas.billing.tenant.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class UsageService {
    private final UsageEventRepository usageEventRepository;

    public UsageService(UsageEventRepository usageEventRepository) {
        this.usageEventRepository = usageEventRepository;
    }

    @Transactional
    public void recordUsage(UsageEventRequest request) {
        UUID tenantId = TenantContext.getRequiredTenantId();
        if (usageEventRepository.existsByTenantIdAndIdempotencyKey(tenantId, request.idempotencyKey())) {
            return;
        }

        usageEventRepository.save(new UsageEvent(
                UUID.randomUUID(),
                tenantId,
                request.idempotencyKey(),
                request.metric(),
                request.quantity(),
                request.occurredAt()));
    }
}
