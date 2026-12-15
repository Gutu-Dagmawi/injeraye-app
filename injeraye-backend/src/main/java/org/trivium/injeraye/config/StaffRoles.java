package org.trivium.injeraye.config;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;
import org.trivium.injeraye.shared.Permissions;
import org.trivium.injeraye.shared.StaffRole;
import org.trivium.spi.RoleDefinitionProvider;

/**
 * The Company's staff roles, declared to IAM as platform roles: held across the whole service and in no employer's
 * business. Every one opens the office today; what each may do beyond that arrives with the module that needs it.
 * Employers' own roles are business roles, declared when the employer portal opens.
 */
final class StaffRoles implements RoleDefinitionProvider {

    @Override
    public Set<RoleDefinition> getRoleDefinitions() {
        return Arrays.stream(StaffRole.values())
                .map(role -> RoleDefinition.builder()
                        .name(role.name())
                        .description(describe(role))
                        .permissionNames(Set.of(Permissions.OFFICE_ACCESS))
                        .platform(true)
                        .build())
                .collect(Collectors.toUnmodifiableSet());
    }

    /** A role's words in IAM's own records; a person reads the catalogs' words instead. */
    static String describe(StaffRole role) {
        return switch (role) {
            case ADMINISTRATOR -> "Runs users, permissions, settings, role standards and channels";
            case OPERATIONS_LEAD -> "Sets priorities, watches quality, handles complaints and licence records";
            case ACCOUNT_MANAGER -> "Onboards and verifies employers, takes requests, runs account reviews";
            case RECRUITER -> "Writes posts, screens, shortlists, books interviews, follows up";
            case DESK_OFFICER -> "Registers jobseekers who come in or send documents, records their consent";
            case FINANCE_OFFICER -> "Issues invoices, records payments, follows what is owed";
        };
    }
}
