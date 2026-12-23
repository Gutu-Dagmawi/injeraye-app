package org.trivium.injeraye.shared;

/**
 * Who took a business step: a person, by the {@link Caller} an entrance checked, or an {@link Automation}. A step's
 * command takes one, and the record it keeps says which (law 4, decision 0010).
 */
public sealed interface Actor permits Caller, Automation {}
