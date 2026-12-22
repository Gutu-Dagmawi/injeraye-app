package org.trivium.injeraye.shared;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class AutomationTest {

    @Test
    void anAutomationIsNamedByACode() {
        assertThat(new Automation("invoice-on-start-date").name()).isEqualTo("invoice-on-start-date");
        assertThat(new Automation("aftercare1").name()).isEqualTo("aftercare1");
    }

    @Test
    void refusesWordsSpacesAndCapitals() {
        for (String name : new String[] {"", "Invoice", "invoice on start", "-invoice", "invoice-", "invoice--start"}) {
            assertThatThrownBy(() -> new Automation(name)).as(name).isInstanceOf(IllegalArgumentException.class);
        }
    }
}
