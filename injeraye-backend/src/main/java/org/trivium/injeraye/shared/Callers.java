package org.trivium.injeraye.shared;

import java.util.Optional;

/** Who is calling on this request. {@code config} answers it from IAM's sign-in; nobody else reads IAM's principal. */
public interface Callers {

    /** The signed-in person, or empty when nobody is signed in on this request. */
    Optional<Caller> current();
}
