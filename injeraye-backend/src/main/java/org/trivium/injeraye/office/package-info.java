/**
 * The office entrance: the Company staff's HTTP surface, under {@code /api/office}. It holds controllers and their
 * permission checks, and asks other modules only through what they publish. It never depends on another entrance.
 */
@org.springframework.modulith.ApplicationModule(displayName = "Office entrance")
package org.trivium.injeraye.office;
