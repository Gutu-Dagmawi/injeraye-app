package org.trivium.injeraye.config;

import java.util.Set;
import org.trivium.entity.PermissionRisk;
import org.trivium.injeraye.shared.Permissions;
import org.trivium.spi.PermissionCatalogProvider;

/** What the staff may do, as IAM's catalogue. It grows with each module; which role holds which is {@link StaffRoles}. */
final class StaffPermissions implements PermissionCatalogProvider {

    @Override
    public Set<PermissionDefinition> getPermissionDefinitions() {
        return Set.of(PermissionDefinition.builder()
                .name(Permissions.OFFICE_ACCESS)
                .group("office")
                .risk(PermissionRisk.ROUTINE)
                .build());
    }
}
