package org.trivium.injeraye.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.trivium.audit.api.AuditActorRole;
import org.trivium.audit.event.AuditPlane;
import org.trivium.audit.spi.AuditActors.Actor;
import org.trivium.injeraye.shared.Automation;
import org.trivium.injeraye.shared.Caller;

/** The activity log names a person by their checked caller and an automation by its code, and never guesses. */
class LedgerActorsTest {

    // An invented member of staff.
    private static final Caller RECRUITER = new Caller(
            41L, "hanna.recruiter@injeraye.test", Set.of("RECRUITER", "DESK_OFFICER"), Set.of("OFFICE_ACCESS"));

    private final LedgerActors nobodyCalling = new LedgerActors(Optional::empty);
    private final LedgerActors recruiterCalling = new LedgerActors(() -> Optional.of(RECRUITER));

    @Test
    void aMemberOfStaffIsRecordedByAnOpaqueIdAndNamedByTheirSignIn() {
        Actor actor = nobodyCalling.of(RECRUITER).orElseThrow();

        assertThat(actor.id()).isEqualTo("account-41");
        assertThat(actor.name()).isEqualTo("hanna.recruiter@injeraye.test");
        assertThat(actor.accountId()).isEqualTo(41L);
        assertThat(actor.plane()).isEqualTo(AuditPlane.PLATFORM);
        assertThat(actor.businessId()).isNull();
    }

    @Test
    void aPersonActsInTheirFirstRoleInStaffRoleOrder() {
        assertThat(nobodyCalling.of(RECRUITER).orElseThrow().role()).isEqualTo("RECRUITER");
        assertThat(LedgerActors.firstRole(new Caller(1L, "a@injeraye.test", Set.of(), Set.of())))
                .isEqualTo("UNKNOWN");
    }

    @Test
    void anAutomationIsNamedByItsCode() {
        Actor actor = nobodyCalling.of(new Automation("invoice-on-start-date")).orElseThrow();

        assertThat(actor.id()).isEqualTo("invoice-on-start-date");
        assertThat(actor.name()).isEqualTo("invoice-on-start-date");
        assertThat(actor.role()).isEqualTo(AuditActorRole.SYSTEM);
        assertThat(actor.accountId()).isNull();
        assertThat(actor.plane()).isEqualTo(AuditPlane.PLATFORM);
    }

    @Test
    void someoneWhoIsNotStaffLeavesNoPersonalDetailInTheLog() {
        Caller jobseeker = new Caller(99L, "abebe.jobseeker@injeraye.test", Set.of(), Set.of());

        Actor actor = nobodyCalling.of(jobseeker).orElseThrow();

        assertThat(actor.id()).isEqualTo("account-99");
        assertThat(actor.name()).isNull();
        assertThat(actor.role()).isEqualTo(AuditActorRole.UNKNOWN);
    }

    @Test
    void aHandleItDoesNotKnowNamesNobody() {
        assertThat(nobodyCalling.of(new Object())).isEmpty();
        assertThat(nobodyCalling.of(null)).isEmpty();
    }

    @Test
    void offARequestNobodyIsCalling() {
        assertThat(nobodyCalling.caller()).isEmpty();
        assertThat(recruiterCalling.caller()).map(Actor::accountId).contains(41L);
    }

    @Test
    void anAccountIsNamedOnlyWhenItIsTheCallersOwn() {
        assertThat(recruiterCalling.account(41L, null)).map(Actor::id).contains("account-41");
        assertThat(recruiterCalling.account(42L, null)).isEmpty();
        assertThat(recruiterCalling.account(41L, 7L)).isEmpty();
        assertThat(nobodyCalling.account(41L, null)).isEmpty();
    }
}
