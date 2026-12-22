package org.trivium.injeraye;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.Map;
import java.util.Set;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.support.TransactionTemplate;
import org.trivium.audit.api.AuditTrail;
import org.trivium.injeraye.shared.Automation;
import org.trivium.injeraye.shared.Caller;
import org.trivium.injeraye.support.BootedApplication;
import org.trivium.injeraye.support.TestDatabase;

/**
 * The activity log on PostgreSQL 17: it keeps its own schema and history, it says whether a person or an automation
 * acted (decision 0010), a step that rolls back leaves no record, and the application can never change or remove one.
 */
@BootedApplication
class ActivityLogIT implements TestDatabase {

    // An invented member of staff.
    private static final Caller RECRUITER =
            new Caller(41L, "hanna.recruiter@injeraye.test", Set.of("RECRUITER"), Set.of("OFFICE_ACCESS"));

    @Autowired
    AuditTrail trail;

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    TransactionTemplate transaction;

    @Test
    void theLogKeepsItsOwnSchemaAndHistory() {
        assertThat(jdbc.queryForObject(
                        "select count(*) from pg_tables where schemaname = 'audit' and tablename = 'flyway_schema_history'",
                        Integer.class))
                .isOne();
    }

    @Test
    void aPersonsStepNamesThePerson() {
        String step = recordedBy(RECRUITER);

        Map<String, @Nullable Object> record = recordOf(step);
        assertThat(record)
                .containsEntry("actor_id", "account-41")
                .containsEntry("actor_name", "hanna.recruiter@injeraye.test")
                .containsEntry("actor_account_id", 41L)
                .containsEntry("actor_role", "RECRUITER")
                .containsEntry("plane", "PLATFORM")
                .containsEntry("company_id", null);
    }

    @Test
    void anAutomationsStepNamesTheAutomation() {
        String step = recordedBy(new Automation("invoice-on-start-date"));

        Map<String, @Nullable Object> record = recordOf(step);
        assertThat(record)
                .containsEntry("actor_id", "invoice-on-start-date")
                .containsEntry("actor_name", "invoice-on-start-date")
                .containsEntry("actor_role", "SYSTEM")
                .containsEntry("actor_account_id", null);
    }

    @Test
    void aStepThatRollsBackLeavesNoRecord() {
        String step = UUID.randomUUID().toString();

        transaction.executeWithoutResult(status -> {
            trail.record("ACTIVITY_LOG_CHECKED").by(RECRUITER).on("Check", step).commit();
            status.setRollbackOnly();
        });

        assertThat(jdbc.queryForObject(
                        "select count(*) from audit.audit_events where resource_id = ?", Integer.class, step))
                .isZero();
    }

    @Test
    void theApplicationCanNeitherChangeNorRemoveARecord() {
        String step = recordedBy(RECRUITER);

        assertThatThrownBy(() -> jdbc.update(
                        "update audit.audit_events set actor_name = 'someone else' where resource_id = ?", step))
                .isInstanceOf(DataAccessException.class);
        assertThatThrownBy(() -> jdbc.update("delete from audit.audit_events where resource_id = ?", step))
                .isInstanceOf(DataAccessException.class);
        assertThatThrownBy(() -> jdbc.execute("truncate audit.audit_events")).isInstanceOf(DataAccessException.class);
        assertThat(recordOf(step)).containsEntry("actor_name", "hanna.recruiter@injeraye.test");
    }

    private String recordedBy(Object actor) {
        String step = UUID.randomUUID().toString();
        transaction.executeWithoutResult(status ->
                trail.record("ACTIVITY_LOG_CHECKED").by(actor).on("Check", step).commit());
        return step;
    }

    private Map<String, @Nullable Object> recordOf(String step) {
        return jdbc.queryForMap(
                "select actor_id, actor_name, actor_account_id, actor_role, plane, company_id"
                        + " from audit.audit_events where resource_id = ?",
                step);
    }
}
