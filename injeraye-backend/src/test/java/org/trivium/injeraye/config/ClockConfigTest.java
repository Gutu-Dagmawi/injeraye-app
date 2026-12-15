package org.trivium.injeraye.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.ZoneId;
import org.junit.jupiter.api.Test;

class ClockConfigTest {

    @Test
    void theBusinessClockKeepsAddisAbabaTime() {
        assertThat(new ClockConfig().clock().getZone()).isEqualTo(ZoneId.of("Africa/Addis_Ababa"));
    }

    @Test
    void acceptsUtcUnderEveryName() {
        for (String utc : new String[] {"UTC", "Etc/UTC", "Z", "GMT", "Etc/GMT"}) {
            assertThatCode(() -> ClockConfig.requireUtc(ZoneId.of(utc))).as(utc).doesNotThrowAnyException();
        }
    }

    @Test
    void refusesAJvmInAnotherZone() {
        assertThatThrownBy(() -> ClockConfig.requireUtc(ZoneId.of("Africa/Addis_Ababa")))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("-Duser.timezone=UTC");
    }
}
