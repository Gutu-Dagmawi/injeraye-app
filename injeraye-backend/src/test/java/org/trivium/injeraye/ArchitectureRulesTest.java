package org.trivium.injeraye;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.classes;
import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZonedDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * The rules the module walls do not hold (docs/architecture.md). Each names what it protects in its failure message.
 */
class ArchitectureRulesTest {

    private static final String ROOT = "org.trivium.injeraye";

    /** IAM's packages: its types belong in {@code config} alone, so IAM can change without touching a module. */
    private static final String[] IAM = {
        "org.trivium.advice..", "org.trivium.api..", "org.trivium.controller..", "org.trivium.dto..",
        "org.trivium.entity..", "org.trivium.event..", "org.trivium.exception..", "org.trivium.filter..",
        "org.trivium.helpers..", "org.trivium.iam..", "org.trivium.infrastructure..", "org.trivium.logic..",
        "org.trivium.mail..", "org.trivium.phone..", "org.trivium.property..", "org.trivium.session..",
        "org.trivium.spi..", "org.trivium.util..", "org.trivium.validation..", "org.trivium.value.."
    };

    /** The four ways in, one per audience. */
    private static final String[] ENTRANCES = {
        ROOT + ".office..", ROOT + ".employer..", ROOT + ".jobseeker..", ROOT + ".publicsite.."
    };

    private final JavaClasses application = new ClassFileImporter()
            .withImportOption(ImportOption.Predefined.DO_NOT_INCLUDE_TESTS)
            .importPackages(ROOT);

    @Test
    void onlyConfigNamesIam() {
        noClasses()
                .that()
                .resideOutsideOfPackage(ROOT + ".config..")
                .should()
                .dependOnClassesThat()
                .resideInAnyPackage(IAM)
                .because("only config may name IAM's types; every module asks the shared kernel (Callers)")
                .check(application);
    }

    @Test
    void timeComesFromTheInjectedClock() {
        noClasses()
                .that()
                .doNotHaveSimpleName("ClockConfig")
                .should()
                .callMethod(Instant.class, "now")
                .orShould()
                .callMethod(LocalDate.class, "now")
                .orShould()
                .callMethod(LocalDateTime.class, "now")
                .orShould()
                .callMethod(LocalTime.class, "now")
                .orShould()
                .callMethod(ZonedDateTime.class, "now")
                .orShould()
                .callMethod(OffsetDateTime.class, "now")
                .orShould()
                .callMethod(System.class, "currentTimeMillis")
                .orShould()
                .callMethod(Clock.class, "systemUTC")
                .orShould()
                .callMethod(Clock.class, "systemDefaultZone")
                .because("a business date is the date in Addis Ababa, and a test must be able to fix time")
                .check(application);
    }

    @Test
    void errorsAreAnsweredInOnePlace() {
        noClasses()
                .should()
                .beAnnotatedWith(ControllerAdvice.class)
                .orShould()
                .beAnnotatedWith(RestControllerAdvice.class)
                .because("every error is one JSON:API document, written by the shared error handling")
                .allowEmptyShould(true)
                .check(application);
    }

    @Test
    void routesLiveInTheEntrances() {
        classes()
                .that()
                .areAnnotatedWith(RestController.class)
                .should()
                .resideInAnyPackage(ENTRANCES)
                .because("each audience has one entrance, where its permissions are checked")
                .check(application);
    }

    @Test
    void entrancesNeverUseEachOther() {
        for (String entrance : ENTRANCES) {
            String[] others = java.util.Arrays.stream(ENTRANCES)
                    .filter(other -> !other.equals(entrance))
                    .toArray(String[]::new);
            noClasses()
                    .that()
                    .resideInAPackage(entrance)
                    .should()
                    .dependOnClassesThat()
                    .resideInAnyPackage(others)
                    .because("what one audience may see is decided in its own entrance, never borrowed from another's")
                    .allowEmptyShould(true)
                    .check(application);
        }
    }
}
