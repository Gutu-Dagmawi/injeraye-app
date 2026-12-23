package org.trivium.injeraye.employers.internal;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import org.trivium.injeraye.employers.api.AgreementSignature;
import org.trivium.injeraye.employers.api.LicenceCheck;
import org.trivium.injeraye.employers.api.Recorded;
import org.trivium.injeraye.employers.api.SiteVisit;
import org.trivium.injeraye.employers.api.TinCheck;
import org.trivium.injeraye.employers.api.VisitResult;

/**
 * The employers schema's facts, added and read and nothing else: the database refuses a change (V1). Row-level security
 * decides whose facts a thread sees; an office request runs on the root and sees every employer's.
 */
@Repository
class FactStore {

    /** A fact with the employer it is about, as kept. */
    record Kept<T>(long employerId, Recorded<T> recorded) {}

    /** Who recorded a fact, as its two columns. */
    record By(@Nullable Long accountId, @Nullable String automation) {}

    private static final String BY_COLUMNS = "actor_account_id, actor_automation, recorded_at";
    private static final String LATEST = " order by recorded_at desc, id desc limit 1";

    private final JdbcClient jdbc;

    FactStore(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    // ---- licence checks

    boolean add(long employerId, LicenceCheck check, By by, Instant at) {
        return jdbc.sql(
                                "insert into employers.licence_checks (id, employer_id, licence_number, valid_until, checked_on,"
                                        + " corrects, " + BY_COLUMNS + ") values (?, ?, ?, ?, ?, ?, ?, ?, ?)"
                                        + " on conflict (id) do nothing")
                        .params(values(
                                check.id(),
                                employerId,
                                check.licenceNumber(),
                                check.validUntil(),
                                check.checkedOn(),
                                check.corrects(),
                                by.accountId(),
                                by.automation(),
                                OffsetDateTime.ofInstant(at, ZoneOffset.UTC)))
                        .update()
                == 1;
    }

    Optional<Kept<LicenceCheck>> licenceCheck(UUID id) {
        return jdbc.sql("select * from employers.licence_checks where id = ?")
                .param(id)
                .query(FactStore::licenceCheck)
                .optional();
    }

    Optional<Kept<LicenceCheck>> latestLicenceCheck(long employerId) {
        return jdbc.sql("select * from employers.licence_checks where employer_id = ?" + LATEST)
                .param(employerId)
                .query(FactStore::licenceCheck)
                .optional();
    }

    private static Kept<LicenceCheck> licenceCheck(ResultSet row, int n) throws SQLException {
        LicenceCheck check = new LicenceCheck(
                row.getObject("id", UUID.class),
                row.getString("licence_number"),
                date(row, "valid_until"),
                date(row, "checked_on"),
                row.getObject("corrects", UUID.class));
        return kept(row, check);
    }

    // ---- TIN checks

    boolean add(long employerId, TinCheck check, By by, Instant at) {
        return jdbc.sql("insert into employers.tin_checks (id, employer_id, tin, checked_on, corrects, " + BY_COLUMNS
                                + ") values (?, ?, ?, ?, ?, ?, ?, ?) on conflict (id) do nothing")
                        .params(values(
                                check.id(),
                                employerId,
                                check.tin(),
                                check.checkedOn(),
                                check.corrects(),
                                by.accountId(),
                                by.automation(),
                                OffsetDateTime.ofInstant(at, ZoneOffset.UTC)))
                        .update()
                == 1;
    }

    Optional<Kept<TinCheck>> tinCheck(UUID id) {
        return jdbc.sql("select * from employers.tin_checks where id = ?")
                .param(id)
                .query(FactStore::tinCheck)
                .optional();
    }

    Optional<Kept<TinCheck>> latestTinCheck(long employerId) {
        return jdbc.sql("select * from employers.tin_checks where employer_id = ?" + LATEST)
                .param(employerId)
                .query(FactStore::tinCheck)
                .optional();
    }

    private static Kept<TinCheck> tinCheck(ResultSet row, int n) throws SQLException {
        TinCheck check = new TinCheck(
                row.getObject("id", UUID.class),
                row.getString("tin"),
                date(row, "checked_on"),
                row.getObject("corrects", UUID.class));
        return kept(row, check);
    }

    // ---- site visits

    boolean add(long employerId, SiteVisit visit, By by, Instant at) {
        return jdbc.sql(
                                "insert into employers.site_visits (id, employer_id, site_id, visited_on, result, note, corrects, "
                                        + BY_COLUMNS
                                        + ") values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) on conflict (id) do nothing")
                        .params(values(
                                visit.id(),
                                employerId,
                                visit.siteId(),
                                visit.visitedOn(),
                                visit.result().name(),
                                visit.note(),
                                visit.corrects(),
                                by.accountId(),
                                by.automation(),
                                OffsetDateTime.ofInstant(at, ZoneOffset.UTC)))
                        .update()
                == 1;
    }

    Optional<Kept<SiteVisit>> siteVisit(UUID id) {
        return jdbc.sql("select * from employers.site_visits where id = ?")
                .param(id)
                .query(FactStore::siteVisit)
                .optional();
    }

    /** The latest visit to each site of the employer that has been visited, by site. */
    Map<Long, Recorded<SiteVisit>> latestVisits(long employerId) {
        List<Kept<SiteVisit>> latest = jdbc.sql("select distinct on (site_id) * from employers.site_visits"
                        + " where employer_id = ? order by site_id, recorded_at desc, id desc")
                .param(employerId)
                .query(FactStore::siteVisit)
                .list();
        Map<Long, Recorded<SiteVisit>> bySite = new HashMap<>();
        latest.forEach(kept -> bySite.put(kept.recorded().fact().siteId(), kept.recorded()));
        return bySite;
    }

    private static Kept<SiteVisit> siteVisit(ResultSet row, int n) throws SQLException {
        SiteVisit visit = new SiteVisit(
                row.getObject("id", UUID.class),
                row.getLong("site_id"),
                date(row, "visited_on"),
                VisitResult.valueOf(row.getString("result")),
                row.getString("note"),
                row.getObject("corrects", UUID.class));
        return kept(row, visit);
    }

    // ---- agreement signatures

    boolean add(long employerId, AgreementSignature signature, By by, Instant at) {
        return jdbc.sql(
                                "insert into employers.agreement_signatures (id, employer_id, signed_on, terms_version, corrects, "
                                        + BY_COLUMNS + ") values (?, ?, ?, ?, ?, ?, ?, ?) on conflict (id) do nothing")
                        .params(values(
                                signature.id(),
                                employerId,
                                signature.signedOn(),
                                signature.termsVersion(),
                                signature.corrects(),
                                by.accountId(),
                                by.automation(),
                                OffsetDateTime.ofInstant(at, ZoneOffset.UTC)))
                        .update()
                == 1;
    }

    Optional<Kept<AgreementSignature>> agreementSignature(UUID id) {
        return jdbc.sql("select * from employers.agreement_signatures where id = ?")
                .param(id)
                .query(FactStore::agreementSignature)
                .optional();
    }

    Optional<Kept<AgreementSignature>> latestAgreementSignature(long employerId) {
        return jdbc.sql("select * from employers.agreement_signatures where employer_id = ?" + LATEST)
                .param(employerId)
                .query(FactStore::agreementSignature)
                .optional();
    }

    private static Kept<AgreementSignature> agreementSignature(ResultSet row, int n) throws SQLException {
        AgreementSignature signature = new AgreementSignature(
                row.getObject("id", UUID.class),
                date(row, "signed_on"),
                row.getString("terms_version"),
                row.getObject("corrects", UUID.class));
        return kept(row, signature);
    }

    // ---- shared

    private static <T> Kept<T> kept(ResultSet row, T fact) throws SQLException {
        long account = row.getLong("actor_account_id");
        Long accountId = row.wasNull() ? null : account;
        Instant at = row.getObject("recorded_at", OffsetDateTime.class).toInstant();
        return new Kept<>(
                row.getLong("employer_id"), new Recorded<>(fact, at, accountId, row.getString("actor_automation")));
    }

    /** A row's values in column order; some columns are empty on purpose. */
    private static List<@Nullable Object> values(@Nullable Object... columns) {
        return Arrays.asList(columns);
    }

    private static LocalDate date(ResultSet row, String column) throws SQLException {
        return row.getObject(column, LocalDate.class);
    }
}
