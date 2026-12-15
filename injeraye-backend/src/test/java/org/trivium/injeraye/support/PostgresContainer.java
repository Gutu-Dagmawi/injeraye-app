package org.trivium.injeraye.support;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.testcontainers.postgresql.PostgreSQLContainer;

/**
 * The one PostgreSQL 17 of the test JVM, set up as every other environment is: two roles, made before anything
 * migrates.
 *
 * <ul>
 *   <li>{@value #OWNER} owns the database and runs every migration.
 *   <li>{@value #APP} is the application's login: no superuser, no {@code BYPASSRLS}, owning nothing. The container's
 *       own superuser is never the application, because a superuser skips row security.
 * </ul>
 *
 * It starts once, on first use, and the Testcontainers reaper removes it when the JVM exits.
 */
public final class PostgresContainer {

    public static final String APP = "injeraye_app";
    public static final String OWNER = "injeraye_owner";
    private static final String APP_PASSWORD = "injeraye_app_test";
    private static final String OWNER_PASSWORD = "injeraye_owner_test";
    private static final String DATABASE = "injeraye";

    private static final PostgreSQLContainer POSTGRES = new PostgreSQLContainer("postgres:17-alpine");

    static {
        POSTGRES.start();
        provision();
    }

    private PostgresContainer() {}

    private static void provision() {
        try (Connection server = DriverManager.getConnection(
                        POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword());
                Statement sql = server.createStatement()) {
            sql.execute("create role " + OWNER + " login password '" + OWNER_PASSWORD
                    + "' nosuperuser nobypassrls nocreaterole nocreatedb");
            sql.execute("create role " + APP + " login password '" + APP_PASSWORD
                    + "' nosuperuser nobypassrls nocreaterole nocreatedb");
            sql.execute("create database " + DATABASE + " owner " + OWNER);
        } catch (SQLException e) {
            throw new IllegalStateException("Could not make the test database's two roles.", e);
        }
    }

    /** Signs the application and its migrations in, each with its own role. */
    static void logins(DynamicPropertyRegistry registry) {
        String url = "jdbc:postgresql://" + POSTGRES.getHost() + ":" + POSTGRES.getMappedPort(5432) + "/" + DATABASE;
        registry.add("spring.datasource.url", () -> url);
        registry.add("spring.datasource.username", () -> APP);
        registry.add("spring.datasource.password", () -> APP_PASSWORD);
        registry.add("spring.flyway.user", () -> OWNER);
        registry.add("spring.flyway.password", () -> OWNER_PASSWORD);
    }
}
