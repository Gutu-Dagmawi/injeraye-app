package org.trivium.injeraye.office;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;
import org.trivium.injeraye.shared.Caller;

/**
 * Who the signed-in member of staff is. Each field is marked required, so the contract, and the frontend's types made
 * from it, never treat it as optional.
 *
 * @param email the address they sign in with
 * @param roles their staff roles, sorted, so the answer never changes with a set's order
 */
public record MeResource(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) String email,
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED) List<String> roles) {

    static MeResource of(Caller caller) {
        return new MeResource(caller.email(), caller.roles().stream().sorted().toList());
    }
}
