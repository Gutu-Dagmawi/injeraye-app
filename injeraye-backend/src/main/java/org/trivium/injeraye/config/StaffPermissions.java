package org.trivium.injeraye.config;

import java.util.Set;
import org.trivium.entity.PermissionRisk;
import org.trivium.injeraye.shared.Permissions;
import org.trivium.spi.PermissionCatalogProvider;

/** What the staff may do, as IAM's catalogue. It grows with each module; which role holds which is {@link StaffRoles}. */
final class StaffPermissions implements PermissionCatalogProvider {

    @Override
    public Set<PermissionDefinition> getPermissionDefinitions() {
        return Set.of(
                PermissionDefinition.builder()
                        .name(Permissions.OFFICE_ACCESS)
                        .group("office")
                        .risk(PermissionRisk.ROUTINE)
                        .build(),
                PermissionDefinition.builder()
                        .name(Permissions.EMPLOYERS_READ)
                        .group("employers")
                        .requires(Set.of(Permissions.OFFICE_ACCESS))
                        .risk(PermissionRisk.ROUTINE)
                        .build(),
                PermissionDefinition.builder()
                        .name(Permissions.EMPLOYERS_RECORD)
                        .group("employers")
                        .requires(Set.of(Permissions.EMPLOYERS_READ))
                        .risk(PermissionRisk.ROUTINE)
                        .build(),
                // Sensitive: what it records is what lets an employer's vacancies be posted (BR-07).
                PermissionDefinition.builder()
                        .name(Permissions.EMPLOYERS_VERIFY)
                        .group("employers")
                        .requires(Set.of(Permissions.EMPLOYERS_READ))
                        .risk(PermissionRisk.SENSITIVE)
                        .build());
    }
}
