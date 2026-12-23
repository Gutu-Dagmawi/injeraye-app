package org.trivium.injeraye;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.Supplier;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.trivium.injeraye.employers.api.AgreementSignature;
import org.trivium.injeraye.employers.api.EmployerVerification;
import org.trivium.injeraye.employers.api.LicenceCheck;
import org.trivium.injeraye.employers.api.PostingRule;
import org.trivium.injeraye.employers.api.Recorded;
import org.trivium.injeraye.employers.api.Requirement;
import org.trivium.injeraye.employers.api.SiteVisit;
import org.trivium.injeraye.employers.api.TinCheck;
import org.trivium.injeraye.employers.api.Verification;
import org.trivium.injeraye.employers.api.VisitResult;
import org.trivium.injeraye.shared.Automation;
import org.trivium.injeraye.shared.Caller;
import org.trivium.injeraye.support.BootedApplication;
import org.trivium.injeraye.support.TestDatabase;
import org.trivium.jsonapi.spring.ConflictException;
import org.trivium.jsonapi.spring.ValidationException;
import org.trivium.tenancy.TenantContext;

/**
 * The facts that make an employer ready for posts, on PostgreSQL 17: recorded once, read back as the latest of each,
 * never changed, kept apart by employer, and each step in the activity log. Every step runs as an office request does,
 * on the root.
 */
@BootedApplication
class EmployerVerificationIT implements TestDatabase {

    // An invented account manager, and invented employers and sites: each test takes its own employer.
    private static final Caller MANAGER = new Caller(
            52L,
            "meron.manager@injeraye.test",
            Set.of("ACCOUNT_MANAGER"),
            Set.of("OFFICE_ACCESS", "EMPLOYERS_READ", "EMPLOYERS_VERIFY"));
    private static final AtomicLong EMPLOYERS = new AtomicLong(9100);
    private static final LocalDate TODAY = LocalDate.now(ZoneId.of("Africa/Addis_Ababa"));

    @Autowired
    EmployerVerification verification;

    @Autowired
    PostingRule rule;

    @Autowired
    JdbcTemplate jdbc;

    @Test
    void anEmployerBecomesReadyAsItsFactsAreRecorded() {
        long employer = EMPLOYERS.incrementAndGet();
        long bole = employer * 10 + 1;
        long kazanchis = employer * 10 + 2;

        assertThat(root(() -> rule.readiness(employer).missing()))
                .containsExactly(
                        Requirement.LICENCE_CHECKED,
                        Requirement.TIN_CHECKED,
                        Requirement.SITE_VISITED,
                        Requirement.AGREEMENT_SIGNED);

        root(() -> {
            verification.recordLicenceCheck(employer, licence(), MANAGER);
            verification.recordTinCheck(employer, new TinCheck(UUID.randomUUID(), "0041772093", TODAY, null), MANAGER);
            verification.recordSiteVisit(employer, visit(bole, VisitResult.SUITABLE, null), MANAGER);
        });
        assertThat(root(() -> rule.readiness(employer).missing())).containsExactly(Requirement.AGREEMENT_SIGNED);

        root(() -> verification.recordAgreementSignature(
                employer, new AgreementSignature(UUID.randomUUID(), TODAY, "1", null), MANAGER));

        assertThat(root(() -> rule.readiness(employer).postsAllowed())).isTrue();
        assertThat(root(() -> rule.mayPost(employer, bole))).isTrue();
        assertThat(root(() -> rule.mayPost(employer, kazanchis))).isFalse();
    }

    @Test
    void aFactIsReadBackAsRecordedWithWhoRecordedIt() {
        long employer = EMPLOYERS.incrementAndGet();
        LicenceCheck check = new LicenceCheck(
                UUID.randomUUID(), "  14/667/4412/2018 ", TODAY.plusMonths(7), TODAY.minusDays(1), null);

        root(() -> verification.recordLicenceCheck(employer, check, MANAGER));
        root(() -> verification.recordSiteVisit(
                employer, visit(employer * 10, VisitResult.NOT_SUITABLE, "   "), new Automation("visit-import")));

        Verification read = root(() -> verification.of(employer));
        Recorded<LicenceCheck> licence = Objects.requireNonNull(read.licence(), "the licence check");
        assertThat(licence.fact().licenceNumber()).isEqualTo("14/667/4412/2018");
        assertThat(licence.byAccountId()).isEqualTo(52L);
        assertThat(licence.byAutomation()).isNull();
        Recorded<SiteVisit> visit = Objects.requireNonNull(read.visits().get(employer * 10), "the visit");
        assertThat(visit.fact().note()).isNull();
        assertThat(visit.byAutomation()).isEqualTo("visit-import");
    }

    @Test
    void theSameStepSentTwiceIsRecordedOnceAndAnotherFactUnderItsIdIsRefused() {
        long employer = EMPLOYERS.incrementAndGet();
        LicenceCheck check = licence();

        root(() -> verification.recordLicenceCheck(employer, check, MANAGER));
        root(() -> verification.recordLicenceCheck(employer, check, MANAGER));

        assertThat(count("employers.licence_checks", employer)).isOne();
        assertThat(logged(check.id())).isOne();

        LicenceCheck other =
                new LicenceCheck(check.id(), "another number", check.validUntil(), check.checkedOn(), null);
        assertThatThrownBy(() -> root(() -> verification.recordLicenceCheck(employer, other, MANAGER)))
                .isInstanceOfSatisfying(ConflictException.class, refused -> assertThat(
                                refused.getErrors().getFirst().code())
                        .isEqualTo("ERR_FACT_ID_TAKEN"));
        assertThatThrownBy(() -> root(() -> verification.recordLicenceCheck(employer + 1000, check, MANAGER)))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void aCorrectionIsANewRecordAndTheLatestIsRead() {
        long employer = EMPLOYERS.incrementAndGet();
        long site = employer * 10;
        SiteVisit first = visit(site, VisitResult.NOT_SUITABLE, "Changing room shared with storage.");
        SiteVisit correction = new SiteVisit(
                UUID.randomUUID(),
                site,
                first.visitedOn(),
                VisitResult.SUITABLE,
                "Changing room now its own.",
                first.id());

        root(() -> verification.recordSiteVisit(employer, first, MANAGER));
        root(() -> verification.recordSiteVisit(employer, correction, MANAGER));

        assertThat(count("employers.site_visits", employer)).isEqualTo(2);
        assertThat(root(() -> verification.of(employer).visits()))
                .extractingByKey(site)
                .extracting(Recorded::fact)
                .isEqualTo(correction);
    }

    @Test
    void aCorrectionNamesARecordOfTheSameEmployerAndSite() {
        long employer = EMPLOYERS.incrementAndGet();
        long other = EMPLOYERS.incrementAndGet();
        SiteVisit atBole = visit(employer * 10, VisitResult.SUITABLE, null);
        root(() -> verification.recordSiteVisit(employer, atBole, MANAGER));

        SiteVisit atAnotherSite =
                new SiteVisit(UUID.randomUUID(), employer * 10 + 1, TODAY, VisitResult.SUITABLE, null, atBole.id());
        SiteVisit ofAnotherEmployer =
                new SiteVisit(UUID.randomUUID(), employer * 10, TODAY, VisitResult.SUITABLE, null, atBole.id());
        SiteVisit ofNothing =
                new SiteVisit(UUID.randomUUID(), employer * 10, TODAY, VisitResult.SUITABLE, null, UUID.randomUUID());

        assertRefused(() -> verification.recordSiteVisit(employer, atAnotherSite, MANAGER), "ERR_NOTHING_TO_CORRECT");
        assertRefused(() -> verification.recordSiteVisit(other, ofAnotherEmployer, MANAGER), "ERR_NOTHING_TO_CORRECT");
        assertRefused(() -> verification.recordSiteVisit(employer, ofNothing, MANAGER), "ERR_NOTHING_TO_CORRECT");
    }

    @Test
    void aFactIsCheckedBeforeItIsKept() {
        long employer = EMPLOYERS.incrementAndGet();

        assertRefused(
                () -> verification.recordTinCheck(
                        employer, new TinCheck(UUID.randomUUID(), "004177209", TODAY, null), MANAGER),
                "ERR_TIN_FORMAT");
        assertRefused(
                () -> verification.recordAgreementSignature(
                        employer, new AgreementSignature(UUID.randomUUID(), TODAY.plusDays(1), "1", null), MANAGER),
                "ERR_DAY_AHEAD");
        assertRefused(
                () -> verification.recordLicenceCheck(
                        employer, new LicenceCheck(UUID.randomUUID(), " ", TODAY, TODAY, null), MANAGER),
                "ERR_LICENCE_NUMBER");
        assertRefused(
                () -> verification.recordSiteVisit(
                        employer, visit(1L, VisitResult.SUITABLE, "x".repeat(1001)), MANAGER),
                "ERR_NOTE_LENGTH");
        assertRefused(
                () -> verification.recordAgreementSignature(
                        employer, new AgreementSignature(UUID.randomUUID(), TODAY, "", null), MANAGER),
                "ERR_TERMS_VERSION");

        assertThat(count("employers.tin_checks", employer)).isZero();
    }

    @Test
    void theApplicationCanNeitherChangeNorRemoveAFact() {
        long employer = EMPLOYERS.incrementAndGet();
        root(() -> verification.recordLicenceCheck(employer, licence(), MANAGER));

        for (String table : new String[] {"licence_checks", "tin_checks", "site_visits", "agreement_signatures"}) {
            assertThatThrownBy(() -> root(() -> jdbc.update(
                            "update employers." + table + " set recorded_at = now() where employer_id = ?", employer)))
                    .isInstanceOf(DataAccessException.class);
            assertThatThrownBy(() -> root(
                            () -> jdbc.update("delete from employers." + table + " where employer_id = ?", employer)))
                    .isInstanceOf(DataAccessException.class);
            assertThatThrownBy(() -> root(() -> jdbc.execute("truncate employers." + table)))
                    .isInstanceOf(DataAccessException.class);
        }
        assertThat(count("employers.licence_checks", employer)).isOne();
    }

    @Test
    void anEmployersFactsAreItsOwn() {
        long employer = EMPLOYERS.incrementAndGet();
        root(() -> verification.recordLicenceCheck(employer, licence(), MANAGER));

        String query = "select count(*) from employers.licence_checks where employer_id = ?";
        assertThat(jdbc.queryForObject(query, Integer.class, employer))
                .as("unbound")
                .isZero();
        assertThat(TenantContext.callAs(employer + 1, () -> jdbc.queryForObject(query, Integer.class, employer)))
                .as("another employer")
                .isZero();
        assertThat(TenantContext.callAs(employer, () -> jdbc.queryForObject(query, Integer.class, employer)))
                .as("its own")
                .isOne();
        assertThatThrownBy(() -> TenantContext.runAs(
                        employer + 1, () -> verification.recordLicenceCheck(employer, licence(), MANAGER)))
                .as("another employer cannot add to it")
                .isInstanceOf(DataAccessException.class);
    }

    @Test
    void eachStepIsInTheActivityLogUnderItsEmployer() {
        long employer = EMPLOYERS.incrementAndGet();
        SiteVisit visit = visit(employer * 10, VisitResult.SUITABLE, null);

        root(() -> verification.recordSiteVisit(employer, visit, MANAGER));

        assertThat(root(() -> jdbc.queryForMap(
                        "select action, company_id, actor_id, actor_role from audit.audit_events where resource_id = ?",
                        visit.id().toString())))
                .containsEntry("action", "SITE_VISIT_RECORDED")
                .containsEntry("company_id", employer)
                .containsEntry("actor_id", "account-52")
                .containsEntry("actor_role", "ACCOUNT_MANAGER");
    }

    // ---- helpers

    private static LicenceCheck licence() {
        return new LicenceCheck(UUID.randomUUID(), "14/667/4412/2018", TODAY.plusMonths(7), TODAY, null);
    }

    private static SiteVisit visit(long site, VisitResult result, @Nullable String note) {
        return new SiteVisit(UUID.randomUUID(), site, TODAY, result, note, null);
    }

    private void assertRefused(Runnable step, String code) {
        assertThatThrownBy(() -> root(step)).isInstanceOfSatisfying(ValidationException.class, refused -> assertThat(
                        refused.getErrors().getFirst().code())
                .isEqualTo(code));
    }

    private int count(String table, long employer) {
        return root(() -> jdbc.queryForObject(
                "select count(*) from " + table + " where employer_id = ?", Integer.class, employer));
    }

    private int logged(UUID id) {
        return root(() -> jdbc.queryForObject(
                "select count(*) from audit.audit_events where resource_id = ?", Integer.class, id.toString()));
    }

    /** As an office request runs: on the root, bound before any transaction opens. */
    private static <T> T root(Supplier<T> step) {
        return TenantContext.callAsRoot(step);
    }

    private static void root(Runnable step) {
        TenantContext.runAsRoot(step);
    }
}
