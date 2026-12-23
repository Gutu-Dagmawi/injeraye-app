package org.trivium.injeraye.shared;

import java.util.Objects;
import java.util.regex.Pattern;

/**
 * An automation that acts on its own: a scheduled job, a provider's callback, a listener. Every business step is one
 * action that a person or an automation may trigger (decision 0010), and the record names which one acted: a person by
 * their {@link Caller}, an automation by this.
 *
 * @param name a code that names the automation in the activity log, lowercase words joined by hyphens, such as {@code
 *     invoice-on-start-date}; never words a person reads
 */
public record Automation(String name) implements Actor {

    private static final Pattern CODE = Pattern.compile("[a-z0-9]+(-[a-z0-9]+)*");

    public Automation {
        Objects.requireNonNull(name, "an automation needs a name");
        if (!CODE.matcher(name).matches()) {
            throw new IllegalArgumentException(
                    "an automation's name is lowercase words joined by hyphens, such as invoice-on-start-date");
        }
    }
}
