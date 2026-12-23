package org.trivium.injeraye.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.trivium.tenancy.RequestTenancy;

class StaffTenantsTest {

    private final StaffTenants tenants = new StaffTenants();

    @Test
    void staffWorkAcrossEveryEmployer() {
        assertThat(tenants.decide(signedIn("ROLE_RECRUITER", "OFFICE_ACCESS")))
                .isInstanceOf(RequestTenancy.EveryBusiness.class);
    }

    @Test
    void someoneWhoCannotOpenTheOfficeReadsNoEmployersRows() {
        assertThat(tenants.decide(signedIn("ROLE_SOMEONE"))).isInstanceOf(RequestTenancy.Unbound.class);
    }

    @Test
    void nobodySignedInReadsNoEmployersRows() {
        assertThat(tenants.decide(null)).isInstanceOf(RequestTenancy.Unbound.class);
        TestingAuthenticationToken notYet = new TestingAuthenticationToken("someone", null, "OFFICE_ACCESS");
        notYet.setAuthenticated(false);
        assertThat(tenants.decide(notYet)).isInstanceOf(RequestTenancy.Unbound.class);
    }

    private static TestingAuthenticationToken signedIn(String... authorities) {
        TestingAuthenticationToken token = new TestingAuthenticationToken(
                "someone",
                null,
                List.of(authorities).stream().map(SimpleGrantedAuthority::new).toList());
        token.setAuthenticated(true);
        return token;
    }
}
