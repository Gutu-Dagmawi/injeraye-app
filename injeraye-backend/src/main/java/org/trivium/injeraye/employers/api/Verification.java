package org.trivium.injeraye.employers.api;

import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * Where an employer stands: the latest of each fact recorded about it, and whether it may have posts.
 *
 * @param employerId the employer's business in {@code trivium-usm}
 * @param licence the latest licence check, or none yet
 * @param tin the latest TIN check, or none yet
 * @param visits the latest visit to each site visited, by site
 * @param agreement the latest record of the agreement signed, or none yet
 * @param readiness what the posting rule says
 */
public record Verification(
        long employerId,
        @Nullable Recorded<LicenceCheck> licence,
        @Nullable Recorded<TinCheck> tin,
        Map<Long, Recorded<SiteVisit>> visits,
        @Nullable Recorded<AgreementSignature> agreement,
        Readiness readiness) {
    public Verification {
        visits = Map.copyOf(visits);
    }
}
