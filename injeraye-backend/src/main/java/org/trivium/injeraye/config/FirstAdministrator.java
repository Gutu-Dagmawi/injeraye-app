package org.trivium.injeraye.config;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.trivium.api.AccountService;
import org.trivium.entity.Account;
import org.trivium.injeraye.shared.StaffRole;

/**
 * The first administrator, made the first time the application starts with {@code
 * injeraye.seed.administrator-email} set. Every other member of staff is invited by an administrator.
 *
 * <p>No password is ever written in a setting. The account gets a password nobody knows, and IAM emails a code to
 * choose one: the administrator opens the sign-in page, chooses "Forgot your password?", and enters it. They then set
 * up an authenticator app, which every member of staff must use.
 *
 * <p>It does nothing when the address already has an account, so it may run on every start. It never changes an
 * existing account's roles.
 */
final class FirstAdministrator implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(FirstAdministrator.class);
    private static final SecureRandom RANDOM = new SecureRandom();

    private final AccountService accounts;
    private final @Nullable String email;

    FirstAdministrator(AccountService accounts, @Nullable String email) {
        this.accounts = accounts;
        this.email = email == null || email.isBlank() ? null : email.strip();
    }

    @Override
    public void run(ApplicationArguments args) {
        @Nullable String address = email;
        if (address == null || accounts.findByEmail(address).isPresent()) {
            return;
        }
        Account made = accounts.createAccount(address, unguessable(), Set.of(StaffRole.ADMINISTRATOR.name()));
        // Vouched for: the address comes from the operator's own setting. Spending the code verifies it, which a code
        // anyone may ask for never does.
        accounts.requestVouchedForgotPasswordOtt(made.getId());
        log.info(
                "Made the first administrator's account (id {}) and emailed them a code to choose a password.",
                made.getId());
    }

    /** 32 random bytes: a password nobody holds, so the account opens only through the emailed code. */
    private static String unguessable() {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes) + "!Aa1";
    }
}
