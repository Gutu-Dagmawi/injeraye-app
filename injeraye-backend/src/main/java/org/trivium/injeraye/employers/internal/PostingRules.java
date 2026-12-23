package org.trivium.injeraye.employers.internal;

import java.util.Collection;
import java.util.EnumSet;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.trivium.injeraye.employers.api.Readiness;
import org.trivium.injeraye.employers.api.Requirement;
import org.trivium.injeraye.employers.api.VisitResult;

/** BR-07 as a rule over the latest facts, with nothing else to ask: the service reads the facts, this decides. */
final class PostingRules {

    private PostingRules() {}

    /**
     * What is still missing, given the latest of each fact.
     *
     * @param latestVisits the latest visit result of each site visited
     */
    static Readiness readiness(
            boolean licenceChecked, boolean tinChecked, Collection<VisitResult> latestVisits, boolean agreementSigned) {
        Set<Requirement> missing = EnumSet.noneOf(Requirement.class);
        if (!licenceChecked) {
            missing.add(Requirement.LICENCE_CHECKED);
        }
        if (!tinChecked) {
            missing.add(Requirement.TIN_CHECKED);
        }
        if (!latestVisits.contains(VisitResult.SUITABLE)) {
            missing.add(Requirement.SITE_VISITED);
        }
        if (!agreementSigned) {
            missing.add(Requirement.AGREEMENT_SIGNED);
        }
        return new Readiness(missing);
    }

    /** A vacancy at a site may be posted once the employer may have posts and that site's latest visit found it suitable. */
    static boolean mayPost(Readiness readiness, @Nullable VisitResult siteLatestVisit) {
        return readiness.postsAllowed() && siteLatestVisit == VisitResult.SUITABLE;
    }
}
