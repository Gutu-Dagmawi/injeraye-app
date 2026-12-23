package org.trivium.injeraye.config;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.trivium.injeraye.shared.Permissions;
import org.trivium.injeraye.shared.StaffRole;

/** Who may do what with employers, as the owner agreed on 23 December 2026. */
class StaffRolesTest {

    @Test
    void everyRoleOpensTheOffice() {
        for (StaffRole role : StaffRole.values()) {
            assertThat(StaffRoles.permissionsOf(role)).contains(Permissions.OFFICE_ACCESS);
        }
    }

    @Test
    void accountManagersAndOperationsLeadsRecordAndVerifyEmployers() {
        for (StaffRole role : new StaffRole[] {StaffRole.ACCOUNT_MANAGER, StaffRole.OPERATIONS_LEAD}) {
            assertThat(StaffRoles.permissionsOf(role))
                    .contains(Permissions.EMPLOYERS_READ, Permissions.EMPLOYERS_RECORD, Permissions.EMPLOYERS_VERIFY);
        }
    }

    @Test
    void recruitersAndAdministratorsOnlySeeEmployers() {
        for (StaffRole role : new StaffRole[] {StaffRole.RECRUITER, StaffRole.ADMINISTRATOR}) {
            assertThat(StaffRoles.permissionsOf(role))
                    .contains(Permissions.EMPLOYERS_READ)
                    .doesNotContain(Permissions.EMPLOYERS_RECORD, Permissions.EMPLOYERS_VERIFY);
        }
    }

    @Test
    void deskAndFinanceOfficersDoNotSeeEmployersYet() {
        for (StaffRole role : new StaffRole[] {StaffRole.DESK_OFFICER, StaffRole.FINANCE_OFFICER}) {
            assertThat(StaffRoles.permissionsOf(role)).containsOnly(Permissions.OFFICE_ACCESS);
        }
    }
}
