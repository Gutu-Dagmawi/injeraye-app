package org.trivium.injeraye.office;

import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.trivium.injeraye.shared.Callers;
import org.trivium.jsonapi.JsonApiDocument;

/** {@code GET /api/office/me}: who the signed-in member of staff is, so the office can open their first page. */
@RestController
class MeController {

    private final Callers callers;

    MeController(Callers callers) {
        this.callers = callers;
    }

    @GetMapping(value = "/office/me", produces = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAuthority('OFFICE_ACCESS')")
    JsonApiDocument<MeResource> me() {
        MeResource me = MeResource.of(callers.current()
                .orElseThrow(() -> new IllegalStateException("The sign-in check let in a request with nobody.")));
        // Built directly, not through JsonApiResponse, so the contract names MeResource's fields: the builder's
        // flattened map would describe "data" as any object, and the frontend's types would lose them.
        return new JsonApiDocument<>(me, List.of(), null, null, List.of());
    }
}
