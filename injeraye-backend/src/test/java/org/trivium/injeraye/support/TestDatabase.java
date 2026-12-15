package org.trivium.injeraye.support;

import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

/** Implemented by every test that boots the application, so all of them share one database and one context. */
public interface TestDatabase {

    @DynamicPropertySource
    static void databaseLogins(DynamicPropertyRegistry registry) {
        PostgresContainer.logins(registry);
    }
}
