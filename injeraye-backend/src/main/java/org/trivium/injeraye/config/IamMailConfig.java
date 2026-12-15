package org.trivium.injeraye.config;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.trivium.exception.MailDeliveryException;
import org.trivium.i18n.api.Messages;
import org.trivium.property.IamProperties;
import org.trivium.spi.EmailTemplateProvider;
import org.trivium.spi.IamMailSender;

/**
 * IAM's emails: its queue hands each one to {@link #iamMailSender}, which gives it to the mail server; the words are
 * {@link BilingualEmails}'. A refusal says only which kind of failure it was, never the message, which may hold a
 * code. IAM keeps the email and tries again.
 */
@Configuration(proxyBeanMethods = false)
class IamMailConfig {

    @Bean
    IamMailSender iamMailSender(JavaMailSender mailServer) {
        return message -> {
            try {
                MimeMessage mime = mailServer.createMimeMessage();
                MimeMessageHelper email = new MimeMessageHelper(mime, true, StandardCharsets.UTF_8.name());
                email.setTo(message.to());
                email.setFrom(message.from());
                email.setSubject(message.subject());
                email.setText(message.textBody(), message.htmlBody());
                mailServer.send(mime);
            } catch (MessagingException | MailException failed) {
                throw new MailDeliveryException("The mail server did not take the email ("
                        + failed.getClass().getSimpleName() + ")");
            }
        };
    }

    @Bean
    EmailTemplateProvider bilingualEmails(
            Messages messages, IamProperties iam, @Value("${injeraye.product-name}") String product) {
        return new BilingualEmails(messages, product, iam.getMail().getOttExpiry());
    }
}
