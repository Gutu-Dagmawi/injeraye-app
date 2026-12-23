package org.trivium.injeraye.employers.api;

import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * The employer's trade licence, checked by eye against the original.
 *
 * @param id chosen by the caller, so the same step sent twice is recorded once
 * @param licenceNumber as printed on the licence
 * @param validUntil the licence's expiry, shown and not enforced
 * @param checkedOn the day it was checked
 * @param corrects the earlier check this one corrects, or none
 */
public record LicenceCheck(
        UUID id,
        String licenceNumber,
        LocalDate validUntil,
        LocalDate checkedOn,
        @Nullable UUID corrects) {
    public LicenceCheck {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(licenceNumber, "licenceNumber");
        Objects.requireNonNull(validUntil, "validUntil");
        Objects.requireNonNull(checkedOn, "checkedOn");
    }
}
