package org.trivium.injeraye.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.trivium.audit.spi.AuditActors;
import org.trivium.audit.spi.AuditReaders;
import org.trivium.injeraye.shared.Callers;

/**
 * The activity log ({@code trivium-audit}) in injeraye. The ledger brings its own beans, schema and migrations; this
 * answers what it asks of its host.
 *
 * <ul>
 *   <li><b>Who acted</b> ({@link LedgerActors}): a person by their checked {@code Caller}, an automation by its {@code
 *       Automation} (decision 0010).
 *   <li><b>Who is reading</b> ({@link LedgerReaders}). No route reads the log yet.
 *   <li><b>Which business a thread works for</b>: the tenancy kit's {@code Tenancy}. An office request runs on the root
 *       ({@link StaffTenants}), so a record is filed in the business its step names ({@code forCompany}), or in none.
 *   <li><b>Its migrations</b> run as the database's owner and grant the application's role only reading and adding
 *       ({@code trivium.audit.migration.*}).
 *   <li><b>Scheduling is on</b>, for the job that seals the records every ten minutes.
 * </ul>
 *
 * <p>Left unanswered on purpose: the address and browser a request came from ({@code RequestClients}), which would
 * keep more about people than the log needs today, and where a person was confirmed to be ({@code
 * AccessOriginSource}), which injeraye does not check.
 */
@Configuration(proxyBeanMethods = false)
@EnableScheduling
class AuditConfig {

    @Bean
    AuditActors auditActors(Callers callers) {
        return new LedgerActors(callers);
    }

    @Bean
    AuditReaders auditReaders(Callers callers) {
        return new LedgerReaders(callers);
    }
}
