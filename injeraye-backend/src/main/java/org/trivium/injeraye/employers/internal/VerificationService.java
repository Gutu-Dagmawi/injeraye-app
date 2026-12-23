package org.trivium.injeraye.employers.internal;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.regex.Pattern;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.trivium.audit.api.AuditEntry;
import org.trivium.audit.api.AuditTrail;
import org.trivium.injeraye.employers.api.AgreementSignature;
import org.trivium.injeraye.employers.api.EmployerVerification;
import org.trivium.injeraye.employers.api.LicenceCheck;
import org.trivium.injeraye.employers.api.PostingRule;
import org.trivium.injeraye.employers.api.Readiness;
import org.trivium.injeraye.employers.api.Recorded;
import org.trivium.injeraye.employers.api.SiteVisit;
import org.trivium.injeraye.employers.api.TinCheck;
import org.trivium.injeraye.employers.api.Verification;
import org.trivium.injeraye.shared.Actor;
import org.trivium.injeraye.shared.Automation;
import org.trivium.injeraye.shared.Caller;
import org.trivium.jsonapi.spring.ConflictException;
import org.trivium.jsonapi.spring.ValidationException;

/**
 * Records what makes an employer ready for posts, and answers the posting rule. Each step checks its fact, adds it
 * once and records itself in the activity log, in one transaction. A fact sent again under its id changes nothing; a
 * different fact under a taken id is refused. Errors carry a code the screen turns into words; their English detail is
 * for a developer.
 */
@Service
class VerificationService implements EmployerVerification, PostingRule {

    static final String ID_TAKEN = "ERR_FACT_ID_TAKEN";
    static final String NOTHING_TO_CORRECT = "ERR_NOTHING_TO_CORRECT";
    static final String DAY_AHEAD = "ERR_DAY_AHEAD";
    static final String LICENCE_NUMBER = "ERR_LICENCE_NUMBER";
    static final String TIN_FORMAT = "ERR_TIN_FORMAT";
    static final String NOTE_LENGTH = "ERR_NOTE_LENGTH";
    static final String TERMS_VERSION = "ERR_TERMS_VERSION";

    private static final Pattern TIN = Pattern.compile("[0-9]{10}");
    private static final int NOTE_MAX = 1000;

    private final FactStore facts;
    private final AuditTrail trail;
    private final Clock clock;

    VerificationService(FactStore facts, AuditTrail trail, Clock clock) {
        this.facts = facts;
        this.trail = trail;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void recordLicenceCheck(long employerId, LicenceCheck sent, Actor by) {
        String number = sent.licenceNumber().strip();
        if (number.isEmpty() || number.length() > 64) {
            throw new ValidationException(LICENCE_NUMBER, "licenceNumber", "A licence number has 1 to 64 characters.");
        }
        notAhead(sent.checkedOn(), "checkedOn");
        LicenceCheck check = new LicenceCheck(sent.id(), number, sent.validUntil(), sent.checkedOn(), sent.corrects());
        correctsOwn(check.corrects(), facts::licenceCheck, employerId, kept -> true);
        if (facts.add(employerId, check, columns(by), now())) {
            log(EmployersAction.LICENCE_CHECK_RECORDED, by, employerId, "LicenceCheck", check.id(), check.corrects())
                    .commit();
        } else {
            sameAsKept(facts.licenceCheck(check.id()), employerId, check);
        }
    }

    @Override
    @Transactional
    public void recordTinCheck(long employerId, TinCheck sent, Actor by) {
        String tin = sent.tin().strip();
        if (!TIN.matcher(tin).matches()) {
            throw new ValidationException(TIN_FORMAT, "tin", "A TIN has 10 digits.");
        }
        notAhead(sent.checkedOn(), "checkedOn");
        TinCheck check = new TinCheck(sent.id(), tin, sent.checkedOn(), sent.corrects());
        correctsOwn(check.corrects(), facts::tinCheck, employerId, kept -> true);
        if (facts.add(employerId, check, columns(by), now())) {
            log(EmployersAction.TIN_CHECK_RECORDED, by, employerId, "TinCheck", check.id(), check.corrects())
                    .commit();
        } else {
            sameAsKept(facts.tinCheck(check.id()), employerId, check);
        }
    }

    @Override
    @Transactional
    public void recordSiteVisit(long employerId, SiteVisit sent, Actor by) {
        notAhead(sent.visitedOn(), "visitedOn");
        String note = sent.note() == null ? null : sent.note().strip();
        if (note != null && note.length() > NOTE_MAX) {
            throw new ValidationException(NOTE_LENGTH, "note", "A note has at most 1000 characters.");
        }
        SiteVisit visit = new SiteVisit(
                sent.id(),
                sent.siteId(),
                sent.visitedOn(),
                sent.result(),
                note == null || note.isEmpty() ? null : note,
                sent.corrects());
        correctsOwn(
                visit.corrects(),
                facts::siteVisit,
                employerId,
                kept -> kept.recorded().fact().siteId() == visit.siteId());
        if (facts.add(employerId, visit, columns(by), now())) {
            log(EmployersAction.SITE_VISIT_RECORDED, by, employerId, "SiteVisit", visit.id(), visit.corrects())
                    .context("siteId", visit.siteId())
                    .context("result", visit.result().name())
                    .commit();
        } else {
            sameAsKept(facts.siteVisit(visit.id()), employerId, visit);
        }
    }

    @Override
    @Transactional
    public void recordAgreementSignature(long employerId, AgreementSignature sent, Actor by) {
        String version = sent.termsVersion().strip();
        if (version.isEmpty() || version.length() > 32) {
            throw new ValidationException(TERMS_VERSION, "termsVersion", "A terms version has 1 to 32 characters.");
        }
        notAhead(sent.signedOn(), "signedOn");
        AgreementSignature signature = new AgreementSignature(sent.id(), sent.signedOn(), version, sent.corrects());
        correctsOwn(signature.corrects(), facts::agreementSignature, employerId, kept -> true);
        if (facts.add(employerId, signature, columns(by), now())) {
            log(
                            EmployersAction.AGREEMENT_SIGNATURE_RECORDED,
                            by,
                            employerId,
                            "AgreementSignature",
                            signature.id(),
                            signature.corrects())
                    .context("termsVersion", signature.termsVersion())
                    .commit();
        } else {
            sameAsKept(facts.agreementSignature(signature.id()), employerId, signature);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public Verification of(long employerId) {
        Recorded<LicenceCheck> licence = facts.latestLicenceCheck(employerId)
                .map(FactStore.Kept::recorded)
                .orElse(null);
        Recorded<TinCheck> tin =
                facts.latestTinCheck(employerId).map(FactStore.Kept::recorded).orElse(null);
        Map<Long, Recorded<SiteVisit>> visits = facts.latestVisits(employerId);
        Recorded<AgreementSignature> agreement = facts.latestAgreementSignature(employerId)
                .map(FactStore.Kept::recorded)
                .orElse(null);
        Readiness readiness = PostingRules.readiness(
                licence != null,
                tin != null,
                visits.values().stream().map(visit -> visit.fact().result()).toList(),
                agreement != null);
        return new Verification(employerId, licence, tin, visits, agreement, readiness);
    }

    @Override
    @Transactional(readOnly = true)
    public Readiness readiness(long employerId) {
        return of(employerId).readiness();
    }

    @Override
    @Transactional(readOnly = true)
    public boolean mayPost(long employerId, long siteId) {
        Verification verification = of(employerId);
        Recorded<SiteVisit> visit = verification.visits().get(siteId);
        return PostingRules.mayPost(
                verification.readiness(), visit == null ? null : visit.fact().result());
    }

    // ---- the checks every step shares

    private void notAhead(LocalDate day, String field) {
        if (day.isAfter(LocalDate.now(clock))) {
            throw new ValidationException(DAY_AHEAD, field, "This day has not come yet.");
        }
    }

    /** A correction names an earlier fact of the same kind about the same employer (and, for a visit, the same site). */
    private static <T> void correctsOwn(
            @Nullable UUID corrects,
            Function<UUID, Optional<FactStore.Kept<T>>> find,
            long employerId,
            java.util.function.Predicate<FactStore.Kept<T>> same) {
        if (corrects == null) {
            return;
        }
        boolean found = find.apply(corrects)
                .filter(kept -> kept.employerId() == employerId)
                .filter(same)
                .isPresent();
        if (!found) {
            throw new ValidationException(
                    NOTHING_TO_CORRECT, "corrects", "There is no such record of this employer to correct.");
        }
    }

    /** The id was taken: the same fact sent again changes nothing; anything else under that id is refused. */
    private static <T> void sameAsKept(Optional<FactStore.Kept<T>> kept, long employerId, T sent) {
        boolean same = kept.filter(k -> k.employerId() == employerId)
                .filter(k -> k.recorded().fact().equals(sent))
                .isPresent();
        if (!same) {
            throw new ConflictException(ID_TAKEN, "Already recorded", "This id already names another record.");
        }
    }

    private AuditEntry log(
            EmployersAction action, Actor by, long employerId, String type, UUID id, @Nullable UUID corrects) {
        AuditEntry entry = trail.record(action).by(by).forCompany(employerId).on(type, id.toString());
        return corrects == null ? entry : entry.context("corrects", corrects.toString());
    }

    private static FactStore.By columns(Actor by) {
        return switch (by) {
            case Caller caller -> new FactStore.By(caller.accountId(), null);
            case Automation automation -> new FactStore.By(null, automation.name());
        };
    }

    private Instant now() {
        return clock.instant();
    }
}
