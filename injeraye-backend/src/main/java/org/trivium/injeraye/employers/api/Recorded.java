package org.trivium.injeraye.employers.api;

import java.time.Instant;
import java.util.Objects;
import org.jspecify.annotations.Nullable;

/**
 * A fact as it was recorded, with who recorded it and when.
 *
 * @param fact what was recorded
 * @param recordedAt when
 * @param byAccountId the member of staff who recorded it, or none when an automation did
 * @param byAutomation the automation that recorded it, or none when a person did
 * @param <T> the kind of fact
 */
public record Recorded<T>(
        T fact,
        Instant recordedAt,
        @Nullable Long byAccountId,
        @Nullable String byAutomation) {
    public Recorded {
        Objects.requireNonNull(fact, "fact");
        Objects.requireNonNull(recordedAt, "recordedAt");
        if ((byAccountId == null) == (byAutomation == null)) {
            throw new IllegalArgumentException("a fact is recorded by a person or by an automation, never both");
        }
    }
}
