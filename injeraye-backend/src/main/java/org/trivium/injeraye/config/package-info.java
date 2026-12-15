/**
 * The wiring: Spring configuration, the business clock, and everything the application must say to IAM. It is the only
 * module that names IAM's types (ArchitectureRulesTest). It answers the kernel's {@code Callers} from IAM's sign-in.
 */
@org.springframework.modulith.ApplicationModule(displayName = "Configuration")
package org.trivium.injeraye.config;
