package org.trivium.injeraye.employers.api;

import java.util.Collections;
import java.util.EnumSet;
import java.util.Set;

/**
 * Whether an employer may have posts yet, and what it still needs.
 *
 * @param missing what is not yet met, in the order of {@link Requirement}; empty when posts are allowed
 */
public record Readiness(Set<Requirement> missing) {
    public Readiness {
        missing = Collections.unmodifiableSet(
                missing.isEmpty() ? EnumSet.noneOf(Requirement.class) : EnumSet.copyOf(missing));
    }

    /** Posts are allowed once nothing is missing. */
    public boolean postsAllowed() {
        return missing.isEmpty();
    }
}
