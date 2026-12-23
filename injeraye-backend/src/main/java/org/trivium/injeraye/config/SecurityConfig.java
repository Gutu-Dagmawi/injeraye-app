package org.trivium.injeraye.config;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.trivium.jsonapi.JsonApiDocument;
import org.trivium.jsonapi.JsonApiResponse;
import org.trivium.property.IamProperties;
import org.trivium.spi.IamHttpSecurityCustomizer;
import org.trivium.tenancy.RequestTenants;
import org.trivium.tenancy.TenantContextFilter;
import tools.jackson.databind.ObjectMapper;

/**
 * Who may reach what. Paths here are inside the servlet context, {@code /api}.
 *
 * <ol>
 *   <li><b>Health</b>, {@code /actuator/health}: open, for the host's probe. It says UP or DOWN and nothing else.
 *   <li><b>The API's description</b>, {@code /v3/api-docs/**}: open where springdoc is on (development and tests),
 *       which is how {@code contracts/} is written. Production turns springdoc off, so the routes do not exist there.
 *   <li><b>IAM's own routes</b>, under its prefix: sign-in, the second factor, the session cookie, password reset.
 *       IAM's customizer decides which are open, and guards the cookie routes against other sites.
 *   <li><b>Everything else</b>, the entrances: a signed-in person, and each route checks its own permission. A refusal
 *       is a JSON:API error, as every other error is. Before the check, the request is bound to the businesses it works
 *       across ({@link StaffTenants}), which row-level security reads.
 * </ol>
 *
 * <p>Every chain is stateless: the sign-in is a bearer header, which a cross-site form cannot send, so there is no
 * CSRF token, and no server session. The session cookie's guard covers the one route that reads a cookie.
 */
@Configuration(proxyBeanMethods = false)
@EnableWebSecurity
@EnableMethodSecurity
class SecurityConfig {

    @Bean
    RequestTenants requestTenants() {
        return new StaffTenants();
    }

    @Bean
    @Order(1)
    SecurityFilterChain healthChain(HttpSecurity http) {
        http.securityMatcher("/actuator/health", "/actuator/health/**")
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        stateless(http);
        apiHeaders(http);
        return http.build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain apiDocsChain(HttpSecurity http) {
        http.securityMatcher("/v3/api-docs", "/v3/api-docs/**")
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        stateless(http);
        apiHeaders(http);
        return http.build();
    }

    @Bean
    @Order(3)
    SecurityFilterChain iamChain(HttpSecurity http, IamHttpSecurityCustomizer iam, IamProperties properties)
            throws Exception {
        String prefix = properties.getApiPathPrefix();
        http.securityMatcher(prefix, prefix + "/**");
        iam.customize(http);
        stateless(http);
        apiHeaders(http);
        return http.build();
    }

    @Bean
    @Order(4)
    SecurityFilterChain entrancesChain(
            HttpSecurity http, IamHttpSecurityCustomizer iam, ObjectMapper json, RequestTenants tenants)
            throws Exception {
        iam.customize(http);
        // After sign-in and before the permission checks: the request's businesses are bound before any route runs.
        http.addFilterBefore(new TenantContextFilter(tenants, json), AuthorizationFilter.class);
        // After IAM's, so these replace IAM's refusals on this chain alone, which serves none of IAM's routes.
        http.exceptionHandling(refusals -> refusals.authenticationEntryPoint((request, response, refused) -> refuse(
                        json,
                        response,
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "ERR_UNAUTHORIZED",
                        "Sign in first",
                        "This needs you to be signed in. Sign in, then try again."))
                .accessDeniedHandler((request, response, denied) -> refuse(
                        json,
                        response,
                        HttpServletResponse.SC_FORBIDDEN,
                        "ERR_FORBIDDEN",
                        "Not allowed",
                        "Your sign-in does not allow this.")));
        stateless(http);
        apiHeaders(http);
        return http.build();
    }

    private static void refuse(
            ObjectMapper json, HttpServletResponse response, int status, String code, String title, String detail)
            throws IOException {
        JsonApiDocument<Void> document = JsonApiResponse.errors()
                .error(error -> error.status(status).code(code).title(title).detail(detail))
                .build();
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        json.writeValue(response.getWriter(), document);
    }

    private static void stateless(HttpSecurity http) {
        http.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable);
    }

    private static void apiHeaders(HttpSecurity http) {
        http.headers(headers -> headers
                // An API serves no page, so nothing may be loaded or framed from a response.
                .contentSecurityPolicy(csp -> csp.policyDirectives("default-src 'none'; frame-ancestors 'none'")));
    }
}
