package org.trivium.injeraye;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

/**
 * The modules' walls. A module may use another's published types and nothing else, and no two modules may depend on
 * each other in a ring. It also draws the modules and their dependencies into {@code target/spring-modulith-docs}.
 */
class ModularityTest {

    private final ApplicationModules modules = ApplicationModules.of(InjerayeApplication.class);

    @Test
    void everyModuleKeepsToItsWalls() {
        modules.verify();
    }

    @Test
    void writesTheModuleMap() {
        new Documenter(modules).writeModulesAsPlantUml().writeIndividualModulesAsPlantUml();
    }
}
