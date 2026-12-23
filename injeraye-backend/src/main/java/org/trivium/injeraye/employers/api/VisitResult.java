package org.trivium.injeraye.employers.api;

/** What a site visit found. */
public enum VisitResult {
    /** The workplace is as the employer described it, and safe to send people to. */
    SUITABLE,
    /** Something must change first; the visit's note says what. */
    NOT_SUITABLE
}
