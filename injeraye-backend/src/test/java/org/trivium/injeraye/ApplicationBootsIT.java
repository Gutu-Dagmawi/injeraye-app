package org.trivium.injeraye;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.time.Clock;
import java.time.ZoneId;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.ApplicationContext;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.RestController;
import org.trivium.injeraye.support.BootedApplication;
import org.trivium.injeraye.support.Http;
import org.trivium.injeraye.support.PostgresContainer;
import org.trivium.injeraye.support.TestDatabase;

/**
 * The walking skeleton boots whole on PostgreSQL 17: IAM migrates its own schema, Hibernate's check passes, the
 * health probe is UP, and everything that is not open is refused as JSON:API.
 */
@BootedApplication
class ApplicationBootsIT implements TestDatabase {

    @LocalServerPort
    int port;

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    Clock clock;

    @Autowired
    ApplicationContext context;

    @Test
    void theHealthProbeSaysUpAndNothingMore() {
        HttpResponse<String> health = new Http(port).get("/actuator/health");

        assertThat(health.statusCode()).isEqualTo(200);
        assertThat(health.body()).isEqualTo("{\"groups\":[\"liveness\",\"readiness\"],\"status\":\"UP\"}");
    }

    @Test
    void anEntranceRefusesAStrangerAsJsonApi() {
        HttpResponse<String> refused = new Http(port).get("/office/me");

        assertThat(refused.statusCode()).isEqualTo(401);
        assertThat(refused.body()).contains("\"errors\"").contains("ERR_UNAUTHORIZED");
    }

    @Test
    void theApplicationIsNeitherSuperuserNorOwner() {
        assertThat(jdbc.queryForObject("select current_user", String.class)).isEqualTo(PostgresContainer.APP);
        assertThat(jdbc.queryForObject(
                        "select rolsuper or rolbypassrls from pg_roles where rolname = current_user", Boolean.class))
                .isFalse();
    }

    @Test
    void iamKeepsItsOwnSchemaAndHistory() {
        assertThat(jdbc.queryForObject(
                        // pg_tables lists every table; information_schema only those the app role may use.
                        "select count(*) from pg_tables where schemaname = 'iam' and tablename = 'flyway_schema_history'",
                        Integer.class))
                .isOne();
    }

    @Test
    void noRouteOfTheActivityLogIsServed() {
        // Its routes stay off until the screen that reads the log, and the permission it checks, are agreed.
        assertThat(context.getBeansWithAnnotation(RestController.class).values())
                .noneMatch(controller -> controller.getClass().getName().startsWith("org.trivium.audit"));
    }

    @Test
    void theBusinessClockIsInAddisAbaba() {
        assertThat(clock.getZone()).isEqualTo(ZoneId.of("Africa/Addis_Ababa"));
    }
}
