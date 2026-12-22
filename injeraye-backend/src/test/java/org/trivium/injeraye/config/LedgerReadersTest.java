package org.trivium.injeraye.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.trivium.audit.spi.AuditReaders;
import org.trivium.audit.spi.AuditReaders.Reader;
import org.trivium.audit.testkit.AuditReadersContract;
import org.trivium.injeraye.shared.Caller;

/** The ledger's contract for its readers, and the signed-in person reading with what IAM gave them. */
class LedgerReadersTest implements AuditReadersContract {

    @Override
    public AuditReaders readers() {
        return new LedgerReaders(Optional::empty);
    }

    @Test
    void theSignedInPersonReadsWithTheirOwnPermissionsInNoBusiness() {
        Caller lead = new Caller(7L, "meron.lead@injeraye.test", Set.of("OPERATIONS_LEAD"), Set.of("OFFICE_ACCESS"));

        Reader reader = new LedgerReaders(() -> Optional.of(lead)).current();

        assertThat(reader.accountId()).isEqualTo(7L);
        assertThat(reader.name()).isEqualTo("meron.lead@injeraye.test");
        assertThat(reader.permissions()).containsExactly("OFFICE_ACCESS");
        assertThat(reader.businessId()).isNull();
    }
}
