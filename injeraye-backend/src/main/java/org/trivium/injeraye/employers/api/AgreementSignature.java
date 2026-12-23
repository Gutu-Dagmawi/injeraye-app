package org.trivium.injeraye.employers.api;

import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * The service agreement, signed on paper. Its fees, its signatory and signing in Shortlist arrive with the agreement
 * record (CP-05).
 *
 * @param id chosen by the caller, so the same step sent twice is recorded once
 * @param signedOn the day it was signed
 * @param termsVersion the version of the terms signed, such as {@code 1}
 * @param corrects the earlier record this one corrects, or none
 */
public record AgreementSignature(
        UUID id,
        LocalDate signedOn,
        String termsVersion,
        @Nullable UUID corrects) {
    public AgreementSignature {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(signedOn, "signedOn");
        Objects.requireNonNull(termsVersion, "termsVersion");
    }
}
