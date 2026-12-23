package org.trivium.injeraye.config;

import org.jspecify.annotations.Nullable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.trivium.injeraye.shared.Permissions;
import org.trivium.tenancy.RequestTenancy;
import org.trivium.tenancy.RequestTenants;

/**
 * Which businesses a request works across, for row-level security. The Company's staff work across every employer,
 * so a request by anyone who opens the office runs on the root. Anyone else is unbound and reads no employer's rows:
 * the employer portal will bind its users to their own business when it opens.
 */
final class StaffTenants implements RequestTenants {

    @Override
    public RequestTenancy decide(@Nullable Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return new RequestTenancy.Unbound();
        }
        for (GrantedAuthority granted : authentication.getAuthorities()) {
            if (Permissions.OFFICE_ACCESS.equals(granted.getAuthority())) {
                return new RequestTenancy.EveryBusiness();
            }
        }
        return new RequestTenancy.Unbound();
    }
}
