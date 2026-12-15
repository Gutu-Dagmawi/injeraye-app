package org.trivium.injeraye.config;

import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.trivium.entity.Account;
import org.trivium.infrastructure.spring.AccountUserDetail;
import org.trivium.injeraye.shared.Caller;
import org.trivium.injeraye.shared.Callers;

/**
 * Who is calling, read from IAM's principal. Off a request, or for a caller IAM did not sign in, there is nobody: it
 * never names an account it guessed. IAM's authorities hold roles as {@code ROLE_<name>} and permissions as their names.
 */
final class IamCallers implements Callers {

    private static final String ROLE_PREFIX = "ROLE_";

    @Override
    public Optional<Caller> current() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof AccountUserDetail principal)) {
            return Optional.empty();
        }
        Account account = principal.getAccount();
        if (account == null || account.getId() == null) {
            return Optional.empty();
        }
        Set<String> roles = new HashSet<>();
        Set<String> permissions = new HashSet<>();
        for (GrantedAuthority granted : principal.getAuthorities()) {
            String name = granted.getAuthority();
            if (name == null) {
                continue;
            }
            if (name.startsWith(ROLE_PREFIX)) {
                roles.add(name.substring(ROLE_PREFIX.length()));
            } else {
                permissions.add(name);
            }
        }
        return Optional.of(new Caller(account.getId(), account.getEmail(), roles, permissions));
    }
}
