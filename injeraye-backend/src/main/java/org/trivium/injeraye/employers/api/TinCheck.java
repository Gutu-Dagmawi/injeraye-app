package org.trivium.injeraye.employers.api;

import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * The employer's tax identification number, checked.
 *
 * @param id chosen by the caller, so the same step sent twice is recorded once
 * @param tin the ten digits that were checked
 * @param checkedOn the day it was checked
 * @param corrects the earlier check this one corrects, or none
 */
public record TinCheck(
        UUID id, String tin, LocalDate checkedOn, @Nullable UUID corrects) {
    public TinCheck {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(tin, "tin");
        Objects.requireNonNull(checkedOn, "checkedOn");
    }
}
