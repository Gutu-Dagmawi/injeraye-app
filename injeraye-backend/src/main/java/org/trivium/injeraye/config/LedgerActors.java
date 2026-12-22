package org.trivium.injeraye.config;

import java.util.Arrays;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.trivium.audit.api.AuditActorRole;
import org.trivium.audit.event.AuditPlane;
import org.trivium.audit.spi.AuditActors;
import org.trivium.injeraye.shared.Automation;
import org.trivium.injeraye.shared.Caller;
import org.trivium.injeraye.shared.Callers;
import org.trivium.injeraye.shared.StaffRole;

/**
 * Who acted, for the activity log: a person by the {@link Caller} that was checked, an automation by its {@link
 * Automation}. A step records with {@code .by(caller)} or {@code .by(automation)}, so the record cannot disagree with
 * the check that let the step run, and nothing is looked up.
 *
 * <ul>
 *   <li><b>Every record names its actor by an opaque id</b>, {@code account-<id>}, never by an address or a number, so
 *       the ledger's key holds no personal detail.
 *   <li><b>A member of staff's name is the address they sign in with</b>, because IAM keeps no other name, and their
 *       role is the first staff role they hold, in {@code StaffRole}'s order: the ledger keeps one role a record. A
 *       step that acts in a particular role says so in the record's context. The Company's staff act on the
 *       platform's plane, in no business.
 *   <li><b>Anyone else who signs in has no name in the log</b>, only their opaque id and the role {@code UNKNOWN}. A
 *       jobseeker's phone number must never reach a table nobody can delete from (law 2); jobseekers and employers'
 *       people are named when they arrive.
 *   <li><b>An automation acts as {@code SYSTEM}</b>, the one role the ledger reads as "not a person", with its code as
 *       its id and name, so the record says which automation acted.
 *   <li><b>Another account is named only when it is the caller's own.</b> injeraye's steps record by handle, so the
 *       ledger asks for an account only when a step names one: an account that is not the caller's is recorded as
 *       somebody who could not be named, never guessed.
 * </ul>
 */
final class LedgerActors implements AuditActors {

    private final Callers callers;

    LedgerActors(Callers callers) {
        this.callers = callers;
    }

    @Override
    public Optional<Actor> caller() {
        return callers.current().map(LedgerActors::person);
    }

    @Override
    public Optional<Actor> of(@Nullable Object handle) {
        if (handle instanceof Caller caller) {
            return Optional.of(person(caller));
        }
        if (handle instanceof Automation automation) {
            return Optional.of(automation(automation));
        }
        return Optional.empty();
    }

    @Override
    public Optional<Actor> account(long accountId, @Nullable Long businessId) {
        if (businessId != null) {
            return Optional.empty();
        }
        return callers.current()
                .filter(caller -> caller.accountId() == accountId)
                .map(LedgerActors::person);
    }

    /** The opaque id an account is recorded by. */
    static String idOf(long accountId) {
        return "account-" + accountId;
    }

    private static Actor person(Caller caller) {
        String role = firstRole(caller);
        boolean staff = !role.equals(AuditActorRole.UNKNOWN);
        return new Actor(
                idOf(caller.accountId()),
                caller.accountId(),
                staff ? caller.email() : null,
                role,
                AuditPlane.PLATFORM,
                null,
                null,
                null,
                null,
                null,
                null);
    }

    /** The first staff role the caller holds, in {@link StaffRole}'s order; the ledger keeps one role a record. */
    static String firstRole(Caller caller) {
        return Arrays.stream(StaffRole.values())
                .map(StaffRole::name)
                .filter(caller.roles()::contains)
                .findFirst()
                .orElse(AuditActorRole.UNKNOWN);
    }

    private static Actor automation(Automation automation) {
        return new Actor(
                automation.name(),
                null,
                automation.name(),
                AuditActorRole.SYSTEM,
                AuditPlane.PLATFORM,
                null,
                null,
                null,
                null,
                null,
                null);
    }
}
