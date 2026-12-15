package org.trivium.injeraye.shared;

/**
 * The Company's staff roles (requirements, Section 4.2). Each is a platform role in IAM: held across the whole service
 * and in no employer's business. One person may hold several in Phase 1; the roles stay separate for permissions and
 * records. Phase 2 adds the verification officer and the assessor.
 */
public enum StaffRole {
    ADMINISTRATOR,
    OPERATIONS_LEAD,
    ACCOUNT_MANAGER,
    RECRUITER,
    DESK_OFFICER,
    FINANCE_OFFICER
}
