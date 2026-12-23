package org.trivium.injeraye.employers.api;

import org.trivium.injeraye.shared.Actor;

/**
 * Records the facts that make an employer ready for posts, and reads them back. Each command is one business step:
 * sent again with the same fact, it changes nothing; sent with another fact under the same id, it is refused. A fact
 * that corrects another names it, and must be about the same employer (and, for a visit, the same site).
 */
public interface EmployerVerification {

    void recordLicenceCheck(long employerId, LicenceCheck check, Actor by);

    void recordTinCheck(long employerId, TinCheck check, Actor by);

    void recordSiteVisit(long employerId, SiteVisit visit, Actor by);

    void recordAgreementSignature(long employerId, AgreementSignature signature, Actor by);

    /** The latest of each fact about the employer, and what the posting rule says. */
    Verification of(long employerId);
}
