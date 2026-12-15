package org.trivium.injeraye;

import static org.assertj.core.api.Assertions.assertThat;

import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.trivium.injeraye.support.BootedApplication;
import org.trivium.injeraye.support.CapturedMail;
import org.trivium.injeraye.support.Http;
import org.trivium.injeraye.support.TestDatabase;
import org.trivium.injeraye.support.Totp;
import org.trivium.mail.MailMessage;
import tools.jackson.databind.JsonNode;

/**
 * The first administrator's first day, end to end: the account the seed made, the emailed code to choose a password,
 * the authenticator app every member of staff must set up, and the office's first route. The emails are in Amharic
 * and English.
 */
@BootedApplication
class StaffSignInIT implements TestDatabase {

    private static final String ADMINISTRATOR = "admin@injeraye.test";
    private static final String PASSWORD = "Sunrise-over-Entoto-2026";
    private static final Duration PATIENCE = Duration.ofSeconds(20);

    @LocalServerPort
    int port;

    @Autowired
    CapturedMail mail;

    @Test
    void theFirstAdministratorSignsInWithAPasswordAndAnAuthenticator() {
        Http http = new Http(port);

        MailMessage reset = mail.await(ADMINISTRATOR, sent -> sent.subject().contains("choose a password"), PATIENCE);
        assertThat(reset.subject()).contains("የይለፍ ቃል");
        assertThat(reset.textBody()).contains("ጤና ይስጥልኝ").contains("Hello,");
        HttpResponse<String> chosen = http.post(
                "/auth/forgot-password",
                Map.of("ott", CapturedMail.codeIn(reset), "newPassword", PASSWORD, "confirmPassword", PASSWORD));
        assertThat(chosen.statusCode()).as(chosen.body()).isEqualTo(204);

        HttpResponse<String> login = http.post("/auth/login", Map.of("email", ADMINISTRATOR, "password", PASSWORD));
        assertThat(login.statusCode()).as(login.body()).isEqualTo(403);
        JsonNode refusal = http.read(login);
        assertThat(refusal.path("type").asString()).isEqualTo("urn:trivium:iam:second-factor-enrolment-required");
        String challenge = refusal.path("challenge").asString();

        MailMessage inbox = mail.await(ADMINISTRATOR, sent -> sent.subject().contains("second sign-in step"), PATIENCE);
        HttpResponse<String> enrolment = http.post(
                "/auth/second-factor/enrolment",
                Map.of("challenge", challenge, "kind", "TOTP", "inboxCode", CapturedMail.codeIn(inbox)));
        assertThat(enrolment.statusCode()).as(enrolment.body()).isEqualTo(200);
        String secret = http.read(enrolment).path("secret").asString();

        HttpResponse<String> confirmed = http.post(
                "/auth/second-factor/enrolment/confirm",
                Map.of("challenge", challenge, "kind", "TOTP", "code", Totp.code(secret, Instant.now())));
        assertThat(confirmed.statusCode()).as(confirmed.body()).isEqualTo(200);
        assertThat(http.read(confirmed).path("recoveryCodes").size()).isPositive();

        HttpResponse<String> session = http.post("/auth/second-factor", Map.of("challenge", challenge));
        assertThat(session.statusCode()).as(session.body()).isEqualTo(200);
        assertThat(session.headers().firstValue("Set-Cookie")).hasValueSatisfying(cookie -> assertThat(cookie)
                .startsWith("__Host-iam-session=")
                .contains("HttpOnly")
                .contains("Secure"));
        JsonNode signedIn = http.read(session);
        assertThat(signedIn.has("refreshToken")
                        && !signedIn.path("refreshToken").isNull())
                .as("the refresh token lives in the cookie alone")
                .isFalse();

        HttpResponse<String> me =
                http.get("/office/me", signedIn.path("accessToken").asString());
        assertThat(me.statusCode()).as(me.body()).isEqualTo(200);
        JsonNode data = http.read(me).path("data");
        assertThat(data.path("email").asString()).isEqualTo(ADMINISTRATOR);
        assertThat(data.path("roles").get(0).asString()).isEqualTo("ADMINISTRATOR");
    }
}
