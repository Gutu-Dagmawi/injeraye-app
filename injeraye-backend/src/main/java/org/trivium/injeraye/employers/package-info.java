/**
 * Employers: what makes an employer ready for posts (OP-01, BR-07). The employer and its sites are {@code trivium-usm}'s
 * business and branches; this module keeps only the facts the office records about them: its trade licence and TIN
 * checked, each site visited, and the service agreement signed. Each fact is written once (law 3), and a correction is
 * a new fact naming the one it corrects.
 *
 * <p>It answers, in one place, whether an employer may have posts yet ({@link
 * org.trivium.injeraye.employers.api.PostingRule}). Entrances and the modules that post vacancies ask it; nothing else
 * decides it. It holds no personal details: a visit's note is about the place.
 */
@org.springframework.modulith.ApplicationModule(displayName = "Employers")
package org.trivium.injeraye.employers;
