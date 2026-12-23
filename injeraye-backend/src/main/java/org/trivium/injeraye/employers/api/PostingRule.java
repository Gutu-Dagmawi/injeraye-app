package org.trivium.injeraye.employers.api;

/**
 * The one place that says whether an employer may have posts (BR-07): its trade licence and TIN checked, at least one
 * site visited and found suitable, and its service agreement signed. A site not yet visited, or found unsuitable, gets
 * no post of its own.
 */
public interface PostingRule {

    /** What the employer still needs before its first post. */
    Readiness readiness(long employerId);

    /** Whether a vacancy at this site of this employer may be posted. */
    boolean mayPost(long employerId, long siteId);
}
