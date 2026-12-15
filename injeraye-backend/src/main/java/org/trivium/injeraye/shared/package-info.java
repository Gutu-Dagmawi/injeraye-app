/**
 * The kernel: the small, plain-Java facts every other module may use, and nothing that belongs to one of them.
 *
 * <ul>
 *   <li>{@link org.trivium.injeraye.shared.Callers}: who is calling, without naming IAM's types. {@code config} answers
 *       it, because only {@code config} may read IAM's principal.
 *   <li>{@link org.trivium.injeraye.shared.StaffRole} and {@link org.trivium.injeraye.shared.Permissions}: the names an
 *       entrance checks. {@code config} declares them to IAM.
 * </ul>
 *
 * <p>It depends on no other module of the application.
 */
@org.springframework.modulith.ApplicationModule(
        displayName = "Shared kernel",
        allowedDependencies = {})
package org.trivium.injeraye.shared;
