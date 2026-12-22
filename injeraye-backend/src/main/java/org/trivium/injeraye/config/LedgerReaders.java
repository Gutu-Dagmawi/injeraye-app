package org.trivium.injeraye.config;

import org.trivium.audit.spi.AuditReaders;
import org.trivium.injeraye.shared.Callers;

/**
 * Who is reading the activity log: the signed-in person, by the opaque id the log names them by, with the permissions
 * IAM gives them, acting in no business.
 * Somebody nobody signed in as holds nothing, so reads nothing. injeraye has no records from before the ledger, so its
 * rules are the ledger's {@code none()}.
 *
 * <p>No route reads the log yet ({@code trivium.audit.web.enabled} is off): the screen that does, and the permission it
 * checks, arrive together and are agreed first.
 */
final class LedgerReaders implements AuditReaders {

    private static final ReadRules RULES = ReadRules.none();

    private final Callers callers;

    LedgerReaders(Callers callers) {
        this.callers = callers;
    }

    @Override
    public Reader current() {
        return callers.current()
                .map(caller -> new Reader(
                        caller.accountId(),
                        null,
                        LedgerActors.idOf(caller.accountId()),
                        null,
                        null,
                        caller.permissions()))
                .orElseGet(() -> new Reader(null, null, null, null, null, null));
    }

    @Override
    public ReadRules rules() {
        return RULES;
    }
}
