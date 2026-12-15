package org.trivium.injeraye.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.servers.Server;
import java.util.List;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * One API description per audience, each written to {@code contracts/<group>.json} and checked by
 * ContractSnapshotIT. The frontend's typed clients are generated from those files, so a change to a route shows up
 * as a change to its contract in the same pull request.
 *
 * <ul>
 *   <li>{@code office}: the Company's staff.
 *   <li>{@code auth}: IAM's sign-in routes, which every area uses.
 * </ul>
 *
 * The jobseeker, employer and public entrances add their groups with their first routes. The server is the
 * relative {@code /api}, so the files never hold the address of the machine that wrote them.
 */
@Configuration(proxyBeanMethods = false)
class ApiDocsConfig {

    @Bean
    OpenAPI injerayeApi() {
        return new OpenAPI().info(new Info().title("injeraye").version("1")).servers(List.of(new Server().url("/api")));
    }

    @Bean
    GroupedOpenApi officeApi() {
        return GroupedOpenApi.builder()
                .group("office")
                .pathsToMatch("/office/**")
                .build();
    }

    @Bean
    GroupedOpenApi authApi() {
        return GroupedOpenApi.builder().group("auth").pathsToMatch("/auth/**").build();
    }
}
