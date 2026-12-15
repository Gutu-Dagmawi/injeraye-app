package org.trivium.injeraye.config;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;
import org.springframework.web.util.HtmlUtils;
import org.trivium.i18n.api.Audience;
import org.trivium.i18n.api.Language;
import org.trivium.i18n.api.Messages;
import org.trivium.i18n.api.Translator;
import org.trivium.mail.RenderedEmail;
import org.trivium.spi.EmailTemplateProvider;

/**
 * The words of every email IAM sends, in Amharic and English, replacing IAM's English-only defaults.
 *
 * <ul>
 *   <li><b>Both languages in one email.</b> IAM's accounts hold no language yet, so Amharic comes first, then English,
 *       each a whole message; the subject carries both.
 *   <li><b>Every word comes from the catalogs</b> ({@code messages/emails/}), through the language engine, which refuses
 *       to start on a missing language, id or variable. The layout here adds no words, and every value is escaped
 *       before it reaches the HTML.
 *   <li><b>A code is typed in, never a link.</b> A code in a web address is kept by histories, logs and referrers, so
 *       the code stands on a line of its own, and IAM's undo link is left out.
 *   <li><b>The service's name is a setting</b> ({@code injeraye.product-name}), because the brand is not chosen yet.
 * </ul>
 */
final class BilingualEmails implements EmailTemplateProvider {

    private static final String BETWEEN_SUBJECTS = " · ";
    private static final String BETWEEN_LANGUAGES = "\n\n————————————————\n\n";

    private final Translator amharic;
    private final Translator english;
    private final String product;
    private final String codeMinutes;

    /**
     * @param messages the language engine
     * @param product the service's name, as people read it
     * @param codeLasts how long IAM's codes work ({@code trivium.iam.mail.ott-expiry}), said in the emails that carry
     *     one, so the words never drift from the setting
     */
    BilingualEmails(Messages messages, String product, Duration codeLasts) {
        this.amharic = messages.translator("emails", Language.of("am"), Audience.NONE);
        this.english = messages.translator("emails", Language.of("en"), Audience.NONE);
        this.product = product;
        if (codeLasts.compareTo(Duration.ofMinutes(1)) < 0
                || codeLasts.toSecondsPart() != 0
                || codeLasts.toNanosPart() != 0) {
            throw new IllegalArgumentException("trivium.iam.mail.ott-expiry must be a whole number of minutes, at least"
                    + " 1: the emails say how long a code works, and must never say longer than it does");
        }
        this.codeMinutes = Long.toString(codeLasts.toMinutes());
    }

    @Override
    public RenderedEmail renderEmailVerification(String recipientEmail, String oneTimeToken) {
        return email(
                "emails.your-code.subject",
                say("emails.your-code.body", Map.of("address", recipientEmail, "product", product)),
                code(oneTimeToken),
                say("emails.code-lasts", Map.of("minutes", codeMinutes)),
                say("emails.not-asked"));
    }

    @Override
    public RenderedEmail renderForgotPasswordOtt(String recipientEmail, String oneTimeToken) {
        return email(
                "emails.reset-code.subject",
                say("emails.reset-code.body", Map.of("product", product)),
                code(oneTimeToken),
                say("emails.code-lasts", Map.of("minutes", codeMinutes)),
                say("emails.reset-code.opens-lock"),
                say("emails.reset-code.not-asked"));
    }

    @Override
    public RenderedEmail renderPasswordReset(String recipientEmail, String temporaryPassword) {
        return email(
                "emails.temporary-password.subject",
                say("emails.temporary-password.body", Map.of("product", product)),
                code(temporaryPassword),
                say("emails.temporary-password.not-expected", Map.of("product", product)));
    }

    @Override
    public RenderedEmail renderPasswordChanged(String recipientEmail) {
        return email(
                "emails.password-changed.subject",
                say("emails.password-changed.body", Map.of("address", recipientEmail)),
                say("emails.tell-someone", Map.of("product", product)));
    }

    @Override
    public RenderedEmail renderPhoneNumberChanged(String recipientEmail, @Nullable String maskedNumber) {
        Block what = maskedNumber == null
                ? say("emails.phone-changed.removed", Map.of("address", recipientEmail))
                : say("emails.phone-changed.added", Map.of("number", maskedNumber, "address", recipientEmail));
        return email("emails.phone-changed.subject", what, say("emails.tell-someone", Map.of("product", product)));
    }

    @Override
    public RenderedEmail renderEmailChangeCode(String recipientEmail, String code) {
        return email(
                "emails.address-change-code.subject",
                say("emails.address-change-code.body", Map.of("address", recipientEmail, "product", product)),
                code(code),
                say("emails.code-lasts", Map.of("minutes", codeMinutes)),
                say("emails.address-change-code.not-you"));
    }

    @Override
    public RenderedEmail renderEmailAddressTaken(String recipientEmail) {
        return email(
                "emails.address-taken.subject",
                say("emails.address-taken.body", Map.of("address", recipientEmail)),
                say("emails.address-taken.next"));
    }

    @Override
    public RenderedEmail renderEmailChanged(
            String recipientEmail, String maskedNewEmail, String undoLink, int undoDays) {
        return email(
                "emails.address-changed.subject",
                say("emails.address-changed.body", Map.of("address", recipientEmail, "newAddress", maskedNewEmail)),
                say("emails.address-changed.undo", Map.of("days", Integer.toString(undoDays), "product", product)));
    }

    @Override
    public RenderedEmail renderSecondFactorEnrolmentCode(String recipientEmail, String code) {
        return email(
                "emails.second-factor-code.subject",
                say("emails.second-factor-code.body", Map.of("product", product)),
                code(code),
                say("emails.code-lasts", Map.of("minutes", codeMinutes)),
                say("emails.not-asked"));
    }

    @Override
    public RenderedEmail renderSecondFactorFailed(String recipientEmail) {
        return email(
                "emails.second-factor-failed.subject",
                say("emails.second-factor-failed.body"),
                say("emails.second-factor-failed.next"));
    }

    @Override
    public RenderedEmail renderRecoveryCodeUsed(String recipientEmail, int codesLeft) {
        return email(
                "emails.recovery-code-used.subject",
                say("emails.recovery-code-used.body", Map.of("left", Integer.toString(codesLeft))),
                say("emails.recovery-code-used.next"));
    }

    @Override
    public RenderedEmail renderSecondFactorAdded(String recipientEmail, String kind) {
        return email(
                "emails.second-factor-added.subject",
                say("emails.second-factor-added.body", Map.of("address", recipientEmail)),
                say("emails.tell-someone", Map.of("product", product)));
    }

    @Override
    public RenderedEmail renderSecondFactorRemoved(String recipientEmail, String kind) {
        return email(
                "emails.second-factor-removed.subject",
                say("emails.second-factor-removed.body", Map.of("address", recipientEmail)),
                say("emails.tell-someone", Map.of("product", product)));
    }

    @Override
    public RenderedEmail renderSecondFactorsReset(String recipientEmail) {
        return email(
                "emails.second-factors-reset.subject",
                say("emails.second-factors-reset.body", Map.of("product", product)),
                say("emails.tell-someone", Map.of("product", product)));
    }

    /** A paragraph of catalog words, or a code on a line of its own. */
    private record Block(
            @Nullable String id,
            Map<String, String> args,
            @Nullable String value) {}

    private static Block say(String id) {
        return new Block(id, Map.of(), null);
    }

    private static Block say(String id, Map<String, String> args) {
        return new Block(id, args, null);
    }

    private static Block code(String value) {
        return new Block(null, Map.of(), value);
    }

    private RenderedEmail email(String subjectId, Block... body) {
        List<Block> blocks = List.of(body);
        Map<String, String> subjectArgs =
                subjectId.equals("emails.your-code.subject") ? Map.of("product", product) : Map.of();
        String subject = amharic.t(subjectId, subjectArgs) + BETWEEN_SUBJECTS + english.t(subjectId, subjectArgs);
        String text = text(amharic, blocks) + BETWEEN_LANGUAGES + text(english, blocks);
        String html = "<!DOCTYPE html><html><body style=\"font-family:'Noto Sans Ethiopic','Nyala',sans-serif;"
                + "line-height:1.6\">"
                + html(amharic, "am", blocks)
                + "<hr>"
                + html(english, "en", blocks)
                + "</body></html>";
        return new RenderedEmail(subject, html, text);
    }

    private String text(Translator in, List<Block> blocks) {
        List<String> lines = new ArrayList<>();
        lines.add(in.t("emails.greeting"));
        for (Block block : blocks) {
            lines.add(block.value() != null ? block.value() : words(in, block));
        }
        lines.add(in.t("emails.footer", Map.of("product", product)));
        return String.join("\n\n", lines);
    }

    private String html(Translator in, String language, List<Block> blocks) {
        StringBuilder html = new StringBuilder("<div lang=\"" + language + "\">");
        html.append(paragraph(in.t("emails.greeting")));
        for (Block block : blocks) {
            @Nullable String value = block.value();
            if (value != null) {
                html.append("<p style=\"font-size:1.5em;letter-spacing:0.15em;font-weight:bold\">")
                        .append(HtmlUtils.htmlEscape(value))
                        .append("</p>");
            } else {
                html.append(paragraph(words(in, block)));
            }
        }
        html.append(paragraph(in.t("emails.footer", Map.of("product", product))));
        return html.append("</div>").toString();
    }

    private String words(Translator in, Block block) {
        @Nullable String id = block.id();
        if (id == null) {
            throw new IllegalStateException("A block holds either words or a code.");
        }
        return in.t(id, block.args());
    }

    private static String paragraph(String words) {
        return "<p>" + HtmlUtils.htmlEscape(words) + "</p>";
    }
}
