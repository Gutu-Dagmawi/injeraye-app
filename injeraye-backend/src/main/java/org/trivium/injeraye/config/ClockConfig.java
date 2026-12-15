package org.trivium.injeraye.config;

import java.time.Clock;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * The one place the wall clock is read. Everything else injects this {@link Clock}, so a test can fix time, and a
 * business date always means the date in Addis Ababa, never the server's zone.
 *
 * <p>It refuses to start unless the JVM's own zone is UTC. A library that quietly reads the default zone would give
 * another date on a server set to another zone, and {@code -Duser.timezone=UTC} is a flag a person can forget.
 */
@Configuration(proxyBeanMethods = false)
class ClockConfig {

    static final ZoneId BUSINESS_ZONE = ZoneId.of("Africa/Addis_Ababa");

    /** Refuses any default zone that is not UTC under some name ({@code UTC}, {@code Etc/UTC}, {@code Z}, {@code GMT}). */
    static void requireUtc(ZoneId defaultZone) {
        if (!defaultZone.normalized().equals(ZoneOffset.UTC)) {
            throw new IllegalStateException("The JVM's default time zone is " + defaultZone.getId()
                    + ", not UTC. Start it with -Duser.timezone=UTC, so no library can read another zone.");
        }
    }

    @Bean
    Clock clock() {
        requireUtc(ZoneId.systemDefault());
        return Clock.system(BUSINESS_ZONE);
    }
}
