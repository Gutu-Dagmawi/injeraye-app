package org.trivium.injeraye.employers.internal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.trivium.injeraye.employers.api.Requirement.AGREEMENT_SIGNED;
import static org.trivium.injeraye.employers.api.Requirement.LICENCE_CHECKED;
import static org.trivium.injeraye.employers.api.Requirement.SITE_VISITED;
import static org.trivium.injeraye.employers.api.Requirement.TIN_CHECKED;
import static org.trivium.injeraye.employers.api.VisitResult.NOT_SUITABLE;
import static org.trivium.injeraye.employers.api.VisitResult.SUITABLE;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.trivium.injeraye.employers.api.Readiness;

@DisplayName("The posting rule (BR-07)")
class PostingRulesTest {

    @Test
    void aNewEmployerNeedsEverythingInTheOrderTheOfficeSeesIt() {
        Readiness readiness = PostingRules.readiness(false, false, List.of(), false);

        assertThat(readiness.postsAllowed()).isFalse();
        assertThat(readiness.missing()).containsExactly(LICENCE_CHECKED, TIN_CHECKED, SITE_VISITED, AGREEMENT_SIGNED);
    }

    @Test
    void anEmployerWithEverythingMetMayHavePosts() {
        Readiness readiness = PostingRules.readiness(true, true, List.of(SUITABLE), true);

        assertThat(readiness.postsAllowed()).isTrue();
        assertThat(readiness.missing()).isEmpty();
    }

    @Test
    void aVisitThatFoundTheSiteUnsuitableIsNotEnough() {
        assertThat(PostingRules.readiness(true, true, List.of(NOT_SUITABLE), true)
                        .missing())
                .containsExactly(SITE_VISITED);
    }

    @Test
    void oneSuitableSiteIsEnoughAmongOthers() {
        assertThat(PostingRules.readiness(true, true, List.of(NOT_SUITABLE, SUITABLE), true)
                        .postsAllowed())
                .isTrue();
    }

    @Test
    void theAgreementUnsignedStopsPostsWhateverElseIsMet() {
        assertThat(PostingRules.readiness(true, true, List.of(SUITABLE), false).missing())
                .containsExactly(AGREEMENT_SIGNED);
    }

    @Test
    void aSiteGetsPostsOnlyOnceItsOwnLatestVisitFoundItSuitable() {
        Readiness ready = PostingRules.readiness(true, true, List.of(SUITABLE), true);
        Readiness notReady = PostingRules.readiness(true, true, List.of(SUITABLE), false);

        assertThat(PostingRules.mayPost(ready, SUITABLE)).isTrue();
        assertThat(PostingRules.mayPost(ready, NOT_SUITABLE)).isFalse();
        assertThat(PostingRules.mayPost(ready, null)).isFalse();
        assertThat(PostingRules.mayPost(notReady, SUITABLE)).isFalse();
    }
}
