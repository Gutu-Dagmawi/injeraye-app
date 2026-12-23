package org.trivium.injeraye.shared;

import java.util.Set;

/**
 * The person a request acts for, as plain values.
 *
 * @param accountId the person's account
 * @param email the address they sign in with
 * @param roles the staff roles they hold, by name
 * @param permissions what they may do here, by name
 */
public record Caller(long accountId, String email, Set<String> roles, Set<String> permissions) implements Actor {

    public Caller {
        roles = Set.copyOf(roles);
        permissions = Set.copyOf(permissions);
    }
}
