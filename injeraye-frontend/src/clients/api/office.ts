/**
 * Generated from contracts/office.json by `pnpm api:types`. Do not edit: change the backend, then regenerate.
 */

export interface paths {
    "/office/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ErrorObject: {
            code?: string;
            detail?: string;
            id?: string;
            links?: components["schemas"]["Links"];
            meta?: components["schemas"]["Meta"];
            source?: components["schemas"]["ErrorSource"];
            status?: string;
            title?: string;
        };
        ErrorSource: {
            header?: string;
            parameter?: string;
            pointer?: string;
        };
        IncludedResource: {
            attributes?: {
                [key: string]: unknown;
            };
            /** Format: int64 */
            id?: number;
            links?: components["schemas"]["Links"];
            meta?: components["schemas"]["Meta"];
            relationships?: {
                [key: string]: components["schemas"]["Relationship"];
            };
            type?: string;
        };
        JsonApiDocumentMeResource: {
            data?: components["schemas"]["MeResource"];
            errors?: components["schemas"]["ErrorObject"][];
            included?: components["schemas"]["IncludedResource"][];
            links?: components["schemas"]["Links"];
            meta?: components["schemas"]["Meta"];
        };
        Links: {
            values?: {
                [key: string]: string;
            };
        };
        MeResource: {
            email: string;
            roles: string[];
        };
        Meta: {
            values?: {
                [key: string]: unknown;
            };
        };
        Relationship: {
            data?: unknown;
            links?: components["schemas"]["Links"];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["JsonApiDocumentMeResource"];
                };
            };
        };
    };
}
