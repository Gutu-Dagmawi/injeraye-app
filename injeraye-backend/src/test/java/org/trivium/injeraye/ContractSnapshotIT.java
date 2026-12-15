package org.trivium.injeraye;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.trivium.injeraye.support.BootedApplication;
import org.trivium.injeraye.support.Http;
import org.trivium.injeraye.support.TestDatabase;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.cfg.DateTimeFeature;
import tools.jackson.databind.json.JsonMapper;

/**
 * The API as the code describes it equals {@code contracts/}, one file per audience. A route changed without its
 * contract fails here; {@code ./dev contracts} (this test with {@code -Dcontracts.write=true}) rewrites the files,
 * and the frontend's types are generated from them.
 */
@BootedApplication
class ContractSnapshotIT implements TestDatabase {

    private static final List<String> GROUPS = List.of("office", "auth");
    private static final Path CONTRACTS = Path.of("..", "contracts");

    private final ObjectMapper canonical = JsonMapper.builder()
            .enable(SerializationFeature.INDENT_OUTPUT)
            .enable(SerializationFeature.ORDER_MAP_ENTRIES_BY_KEYS)
            .disable(DateTimeFeature.WRITE_DATES_AS_TIMESTAMPS)
            .build();

    @LocalServerPort
    int port;

    @Test
    void everyContractIsCurrent() throws IOException {
        Http http = new Http(port);
        boolean write = Boolean.getBoolean("contracts.write");
        for (String group : GROUPS) {
            HttpResponse<String> described = http.get("/v3/api-docs/" + group);
            assertThat(described.statusCode()).as(group).isEqualTo(200);
            String current = canonical(described.body());
            Path file = CONTRACTS.resolve(group + ".json");
            if (write) {
                Files.createDirectories(CONTRACTS);
                Files.writeString(file, current, StandardCharsets.UTF_8);
            }
            assertThat(file)
                    .as("contracts/%s.json is missing: run ./dev contracts", group)
                    .exists();
            assertThat(Files.readString(file, StandardCharsets.UTF_8))
                    .as("contracts/%s.json differs from the code: run ./dev contracts, then pnpm api:types", group)
                    .isEqualTo(current);
        }
    }

    /** Keys sorted, two-space indents, one newline at the end: the same bytes on every machine. */
    private String canonical(String json) {
        JsonNode tree = canonical.readTree(json);
        Object sorted = canonical.treeToValue(tree, Object.class);
        return canonical.writeValueAsString(sorted) + "\n";
    }
}
