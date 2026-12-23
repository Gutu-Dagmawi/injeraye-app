package org.trivium.injeraye.employers.api;

import java.time.LocalDate;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/**
 * A visit to one of the employer's sites.
 *
 * @param id chosen by the caller, so the same step sent twice is recorded once
 * @param siteId the site: a branch of the employer's business in {@code trivium-usm}
 * @param visitedOn the day of the visit
 * @param result what the visit found
 * @param note what a recruiter should know about the place before sending people there, or none; never a person's name
 * @param corrects the earlier visit record this one corrects, or none
 */
public record SiteVisit(
        UUID id,
        long siteId,
        LocalDate visitedOn,
        VisitResult result,
        @Nullable String note,
        @Nullable UUID corrects) {
    public SiteVisit {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(visitedOn, "visitedOn");
        Objects.requireNonNull(result, "result");
    }
}
