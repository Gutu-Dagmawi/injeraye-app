package org.trivium.injeraye.config;

import java.util.Objects;
import javax.sql.DataSource;
import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.sql.init.dependency.DatabaseInitializationDependencyConfigurer;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.trivium.blocks.persistence.LibraryEntities;
import org.trivium.blocks.schema.LibraryMigrations;
import org.trivium.blocks.schema.MigrationProperties;
import org.trivium.entity.Account;
import org.trivium.filter.AuthRateLimitFilter;
import org.trivium.filter.JwtAuthenticationFilter;
import org.trivium.infrastructure.persistence.AccountRepository;
import org.trivium.injeraye.shared.Callers;
import org.trivium.spi.PermissionCatalogProvider;
import org.trivium.spi.RoleDefinitionProvider;

/**
 * IAM in injeraye. IAM brings its own beans; this adds what IAM leaves to its host.
 *
 * <ul>
 *   <li><b>Its tables keep their own history.</b> The building blocks' runner migrates {@code classpath:db/iam} into
 *       schema {@code iam}, with its history in {@code iam.flyway_schema_history}, as the database owner, and grants
 *       the app role what it needs. IAM's tables hold no employer's rows, so they carry no row security.
 *   <li><b>Its entities and repositories join the application's JPA</b>, by naming them: IAM registers neither itself.
 *       Naming IAM's repositories turns off Spring Boot's own search for any, so each module that keeps tables
 *       registers its own, as a library does; and never {@code @EntityScan}, which would drop the libraries' entities.
 *   <li><b>Its two filters run only inside the security chain.</b> A {@code Filter} bean is also run by the servlet
 *       container for every request, outside the chain, so each is registered with the container switched off.
 *   <li><b>The staff's roles and what they may do</b> ({@link StaffRoles}, {@link StaffPermissions}).
 * </ul>
 */
@Configuration(proxyBeanMethods = false)
@Import(DatabaseInitializationDependencyConfigurer.class)
@LibraryEntities(Account.class)
@EnableJpaRepositories(basePackageClasses = AccountRepository.class)
@EnableConfigurationProperties(IamConfig.IamMigration.class)
class IamConfig {

    /** IAM's runner settings, {@code trivium.iam.migration.*}. */
    @ConfigurationProperties("trivium.iam")
    record IamMigration(@Nullable MigrationProperties migration) {}

    @Bean
    LibraryMigrations iamMigrations(ObjectProvider<DataSource> primary, IamMigration settings) {
        MigrationProperties migration = Objects.requireNonNull(
                settings.migration(), "trivium.iam.migration is not set: IAM's tables would never be made");
        return LibraryMigrations.forLibrary("iam", migration, primary, LibraryMigrations.Shape.tenantless());
    }

    @Bean
    RoleDefinitionProvider staffRoles() {
        return new StaffRoles();
    }

    @Bean
    PermissionCatalogProvider staffPermissions() {
        return new StaffPermissions();
    }

    @Bean
    Callers callers() {
        return new IamCallers();
    }

    @Bean
    FilterRegistrationBean<JwtAuthenticationFilter> iamTokenFilterInTheChainOnly(JwtAuthenticationFilter filter) {
        return switchedOffForTheContainer(filter);
    }

    @Bean
    FilterRegistrationBean<AuthRateLimitFilter> iamLimitsInTheChainOnly(AuthRateLimitFilter filter) {
        return switchedOffForTheContainer(filter);
    }

    private static <F extends jakarta.servlet.Filter> FilterRegistrationBean<F> switchedOffForTheContainer(F filter) {
        FilterRegistrationBean<F> registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }
}
