package org.trivium.injeraye.support;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Predicate;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.trivium.mail.MailMessage;
import org.trivium.spi.IamMailSender;

/**
 * Every email IAM sends in a test, kept in memory in place of the mail server: IAM takes the one primary {@link
 * IamMailSender}, and in a test that is this.
 */
public final class CapturedMail implements IamMailSender {

    private final List<MailMessage> sent = new CopyOnWriteArrayList<>();

    @Override
    public void send(MailMessage message) {
        sent.add(message);
    }

    /** The newest email to {@code to} that matches, waiting for IAM's queue to send it. */
    public MailMessage await(String to, Predicate<MailMessage> matches, Duration patience) {
        long deadline = System.nanoTime() + patience.toNanos();
        while (System.nanoTime() < deadline) {
            for (int i = sent.size() - 1; i >= 0; i--) {
                MailMessage message = sent.get(i);
                if (message.to().equalsIgnoreCase(to) && matches.test(message)) {
                    return message;
                }
            }
            try {
                Thread.sleep(50);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException("Interrupted while waiting for an email.", e);
            }
        }
        throw new AssertionError("No matching email to " + to + " within " + patience + ".");
    }

    /** The code an email carries: the line that is one word of letters, digits, {@code -} or {@code _}. */
    public static String codeIn(MailMessage message) {
        return message.textBody()
                .lines()
                .map(String::strip)
                .filter(line -> line.matches("[A-Za-z0-9_-]{6,}"))
                .findFirst()
                .orElseThrow(() -> new AssertionError("The email holds no code on a line of its own."));
    }

    @TestConfiguration(proxyBeanMethods = false)
    public static class Config {

        @Bean
        @Primary
        CapturedMail capturedMail() {
            return new CapturedMail();
        }
    }
}
