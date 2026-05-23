package com.example.saas.billing.auth;

import com.example.saas.billing.tenant.Tenant;
import com.example.saas.billing.tenant.TenantRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
public class AuthService {
    private final AppUserRepository appUserRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(
            AppUserRepository appUserRepository,
            TenantRepository tenantRepository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService
    ) {
        this.appUserRepository = appUserRepository;
        this.tenantRepository = tenantRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    @Transactional
    public AuthResponse register(AuthRequest request) {
        String email = normalizeEmail(request.email());
        if (appUserRepository.existsByEmail(email)) {
            throw new DuplicateEmailException();
        }

        boolean firstAccount = appUserRepository.count() == 0;
        AppRole role = firstAccount ? AppRole.ADMIN : defaultRole(request.requestedRole());
        Tenant tenant = tenantRepository.save(new Tenant(UUID.randomUUID(), tenantName(email)));
        AppUser user = appUserRepository.save(new AppUser(
                UUID.randomUUID(),
                email,
                passwordEncoder.encode(request.password()),
                role,
                tenant.getId()));

        return response(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequest request) {
        AppUser user = appUserRepository.findByEmail(normalizeEmail(request.email()))
                .orElseThrow(InvalidCredentialsException::new);
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }
        return response(user);
    }

    private AuthResponse response(AppUser user) {
        return new AuthResponse(
                tokenService.createToken(user),
                user.getTenantId(),
                user.getEmail(),
                user.getRole());
    }

    private AppRole defaultRole(AppRole requestedRole) {
        return requestedRole == null ? AppRole.USER : requestedRole;
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase();
    }

    private String tenantName(String email) {
        return email.substring(0, email.indexOf("@"));
    }
}
