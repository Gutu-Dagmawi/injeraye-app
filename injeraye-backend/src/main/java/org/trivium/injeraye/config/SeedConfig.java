package org.trivium.injeraye.config;

import org.jspecify.annotations.Nullable;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.trivium.api.AccountService;

/** What the application makes for itself on start ({@link FirstAdministrator}). */
@Configuration(proxyBeanMethods = false)
class SeedConfig {

    @Bean
    FirstAdministrator firstAdministrator(
            AccountService accounts, @Value("${injeraye.seed.administrator-email:}") @Nullable String email) {
        return new FirstAdministrator(accounts, email);
    }
}
