package org.trivium.injeraye.employers.internal;

import org.trivium.audit.api.AuditAction;

/** The steps the employers module records in the activity log. */
enum EmployersAction implements AuditAction {
    LICENCE_CHECK_RECORDED,
    TIN_CHECK_RECORDED,
    SITE_VISIT_RECORDED,
    AGREEMENT_SIGNATURE_RECORDED
}
