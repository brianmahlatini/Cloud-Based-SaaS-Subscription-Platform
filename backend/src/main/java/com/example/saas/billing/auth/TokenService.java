package com.example.saas.billing.auth;

import com.example.saas.billing.config.SecurityProperties;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class TokenService {
    private static final Base64.Encoder BASE64_URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder BASE64_URL_DECODER = Base64.getUrlDecoder();
    private final SecurityProperties securityProperties;
    private final ObjectMapper objectMapper;

    public TokenService(SecurityProperties securityProperties, ObjectMapper objectMapper) {
        this.securityProperties = securityProperties;
        this.objectMapper = objectMapper;
    }

    public String createToken(AppUser user) {
        try {
            Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sub", user.getEmail());
            payload.put("user_id", user.getId().toString());
            payload.put("tenant_id", user.getTenantId().toString());
            payload.put("role", user.getRole().name());
            payload.put("exp", Instant.now().plusSeconds(60 * 60 * 8).getEpochSecond());

            String unsignedToken = encode(header) + "." + encode(payload);
            return unsignedToken + "." + sign(unsignedToken);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to create access token", exception);
        }
    }

    public AuthenticatedUser parse(String token) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length != 3 || !sign(parts[0] + "." + parts[1]).equals(parts[2])) {
                throw new InvalidCredentialsException();
            }

            Map<?, ?> payload = objectMapper.readValue(BASE64_URL_DECODER.decode(parts[1]), Map.class);
            long expiresAt = ((Number) payload.get("exp")).longValue();
            if (Instant.now().getEpochSecond() >= expiresAt) {
                throw new InvalidCredentialsException();
            }

            return new AuthenticatedUser(
                    String.valueOf(payload.get("sub")),
                    String.valueOf(payload.get("tenant_id")),
                    String.valueOf(payload.get("role")));
        } catch (Exception exception) {
            throw new InvalidCredentialsException();
        }
    }

    private String encode(Map<String, Object> value) throws JsonProcessingException {
        return BASE64_URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(value));
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(securityProperties.jwtSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return BASE64_URL_ENCODER.encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("Unable to sign token", exception);
        }
    }
}
