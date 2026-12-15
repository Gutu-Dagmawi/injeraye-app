/**
 * Generated from contracts/auth.json by `pnpm api:types`. Do not edit: change the backend, then regenerate.
 */

export interface paths {
    "/auth/accept-invitation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["acceptInvitation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["changePassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/email-change/undo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["undoEmailChange"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["forgotPassword"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/logout-all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["logoutAll"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["changeMyEmail"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/email/codes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestEmailCode"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/second-factor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["mySecondFactors"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/second-factor/enrolment": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["startEnrolment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/second-factor/recovery-codes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["renewRecoveryCodes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/second-factor/{kind}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["removeFactor"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/me/sign-in": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["mySignIn"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/request-forgot-password-ott": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestForgotPasswordOtt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/request-password-change-ott": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["requestPasswordChangeOtt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/resend-verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resendVerification"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/second-factor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["secondFactor"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/second-factor/enrolment": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["beginEnrolment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/second-factor/enrolment/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["confirmEnrolment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/sign-in-methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["signInMethods"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/switch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["switchBusiness"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/auth/verify-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["verifyEmail"];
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
        /** @description Accepts a business's invitation: with newPassword and confirmNewPassword from an invitation's link, or with currentPassword from a join link sent to someone who signs in already */
        AcceptInvitationRequest: {
            /**
             * Format: password
             * @description Identical to the new password, to prevent typos
             * @example NewStr0ng#Pass!
             */
            confirmNewPassword?: string;
            /**
             * Format: password
             * @description The person's current password, from a join link (5.2): they sign in already, and accept with the password they sign in with.
             */
            currentPassword?: string;
            /**
             * Format: password
             * @description The person's first password, from an invitation's link. Must satisfy the configured strength policy.
             * @example NewStr0ng#Pass!
             */
            newPassword?: string;
            /** @description The token, from the link in the email the business sent. 52 characters. */
            token: string;
        };
        ChangeMyEmailRequest: {
            code: string;
        };
        /** @description Request body for changing the authenticated account's password */
        ChangePasswordRequest: {
            /**
             * @description The account's current password, used to verify identity.
             * @example OldP@ssw0rd!
             */
            currentPassword: string;
            /**
             * Format: password
             * @description The desired new password. Must satisfy the configured strength policy and must not match any of the last N previously used passwords (N = trivium.iam.security.password-history-depth).
             * @example NewStr0ng#Pass!
             */
            newPassword: string;
            /**
             * @description One-Time Token sent to the account's registered email address via POST /v1/auth/request-password-change-ott. Required for accounts where mustChangePassword = false. Ignored (may be null) for first-login forced-change flows.
             * @example ABCD-EFGH
             */
            ott?: string | null;
        };
        CurrentFactor: {
            code: string;
            kind: string;
        };
        EmailCodeResponse: {
            /** Format: date-time */
            expiresAt?: string;
            sentTo?: string;
        };
        Factor: {
            /** Format: date-time */
            addedAt?: string;
            kind?: string;
            /** Format: date-time */
            lastUsedAt?: string;
        };
        /** @description Request body for requesting a password reset OTT */
        ForgotPasswordRequest: {
            /**
             * Format: email
             * @description The registered email address of the account
             * @example user@example.com
             */
            email: string;
        };
        /** @description Request body for submitting a password reset via One-Time Token */
        ForgotPasswordSubmitRequest: {
            /**
             * Format: password
             * @description Identical to the desired new password to prevent typos
             * @example NewStr0ng#Pass!
             */
            confirmPassword: string;
            /**
             * Format: password
             * @description The desired new password. Must satisfy the configured strength policy and must not match any of the last N previously used passwords (N = trivium.iam.security.password-history-depth).
             * @example NewStr0ng#Pass!
             */
            newPassword: string;
            /**
             * @description One-Time Token sent to the account's registered email address via POST /v1/auth/request-forgot-password-ott.
             * @example ABCD-EFGH
             */
            ott: string;
        };
        /** @description Credentials for authenticating an account */
        LoginRequest: {
            /** Format: email */
            email: string;
            password: string;
            /**
             * @description The business to work in (5.0), optional. Opened if the person belongs there; otherwise the one they last worked in, else their first. The response says which opened.
             * @example shop-42
             */
            tenantId?: string;
        };
        /** @description Authentication tokens returned after a successful login or token refresh */
        LoginResponse: {
            /**
             * @description Short-lived JWT access token. Include in the Authorization header as 'Bearer <token>'.
             * @example eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyQGV4YW1wbGUuY29tIn0.signature
             */
            accessToken?: string;
            /**
             * @description True if the account was flagged for a mandatory password change (e.g. first login, admin reset). The client should send the person to a change-password flow. The server refuses every other endpoint (403 password-change-required) only when trivium.iam.security.enforce-password-change is on.
             * @example false
             */
            mustChangePassword?: boolean;
            /**
             * @description Rotating opaque refresh token. Use to obtain a new access token via POST /v1/auth/refresh. Single-use — a new refresh token is issued on each refresh. A switch does not rotate it: its response carries the same token back. Absent with the session cookie on (5.7): the token travels in the cookie, never in a body.
             * @example dXNlckBleGFtcGxlLmNvbToxNzIwMDAwMDAwMDAwOnNlY3JldA
             */
            refreshToken?: string;
            /**
             * @description The business this session works in (5.0), as the access token's tenantId claim names it; null when it works in none.
             * @example shop-42
             */
            tenantId?: string;
            /**
             * @description Every business the person may switch to (5.0), at sign-in; null on a refresh or a switch.
             * @example [
             *       "shop-42",
             *       "shop-7"
             *     ]
             */
            tenantIds?: string[];
        };
        /** @description Request body for ending the current session */
        LogoutRequest: {
            /**
             * @description A refresh token of the session to end. Since 5.7 the whole session ends, whichever of its tokens this is. Required unless the session cookie is on, which carries it instead.
             * @example dXNlckBleGFtcGxlLmNvbToxNzIwMDAwMDAwMDAwOnNlY3JldA
             */
            refreshToken?: string;
        };
        MyEmailCodeRequest: {
            currentPassword: string;
            /** Format: email */
            newEmail: string;
        };
        /** @description Starts adding a second factor, from the account page */
        MySecondFactorEnrolmentRequest: {
            /** @description A code from a factor already held; required when one is held */
            currentFactor?: components["schemas"]["CurrentFactor"];
            /** @description The current password; required when the account has one */
            currentPassword?: string;
        };
        /** @description A new set of recovery codes */
        RecoveryCodesRequest: {
            code: string;
            kind: string;
        };
        RecoveryCodesResponse: {
            recoveryCodes?: string[];
        };
        /** @description Request body for obtaining a new access token using a refresh token */
        RefreshRequest: {
            /**
             * @description A valid, unused refresh token issued by a previous login or refresh call. Tokens are single-use — a new refresh token is returned with each response. Required unless the session cookie is on, which carries it instead.
             * @example dXNlckBleGFtcGxlLmNvbToxNzIwMDAwMDAwMDAwOnNlY3JldA
             */
            refreshToken?: string;
        };
        ResendVerificationRequest: {
            /** Format: email */
            email: string;
        };
        /** @description The first code from the factor being set up */
        SecondFactorConfirmRequest: {
            /** @description The enrolment challenge */
            challenge: string;
            /**
             * @description A code from the factor
             * @example 123456
             */
            code: string;
            /**
             * @description The kind being set up
             * @example TOTP
             */
            kind: string;
        };
        /** @description The inbox code, and the kind of factor to set up */
        SecondFactorEnrolmentRequest: {
            /** @description The enrolment challenge */
            challenge: string;
            /**
             * @description The code sent to the inbox
             * @example ABCD-EFGH
             */
            inboxCode: string;
            /**
             * @description A kind the challenge listed
             * @example TOTP
             */
            kind: string;
        };
        SecondFactorEnrolmentResponse: {
            challenge?: string;
            codeSentTo?: string;
            /** Format: date-time */
            expiresAt?: string;
            factors?: {
                [key: string]: string;
            }[];
        };
        /** @description Removes a second factor, from the account page */
        SecondFactorRemovalRequest: {
            /** @description A code from a factor held, or a recovery code */
            currentFactor: components["schemas"]["CurrentFactor"];
            /** @description The current password; required when the account has one */
            currentPassword?: string;
        };
        /** @description A second-factor code, given to finish signing in */
        SecondFactorRequest: {
            /** @description The challenge the sign-in answered with */
            challenge: string;
            /**
             * @description The code. Left out after an enrolment
             * @example 123456
             */
            code?: string;
            /**
             * @description The kind of factor the code is from: one the challenge listed, such as TOTP, or RECOVERY_CODE. Left out after an enrolment
             * @example TOTP
             */
            kind?: string;
        };
        SecondFactorStatus: {
            factors?: components["schemas"]["Factor"][];
            /** Format: int32 */
            recoveryCodesLeft?: number;
            required?: boolean;
        };
        SignInDetailsResponse: {
            email?: string;
            emailVerified?: boolean;
            hasPassword?: boolean;
            pendingEmail?: string;
            phoneNumber?: string;
            phoneSignIn?: boolean;
        };
        SignInMethodsResponse: {
            phone?: boolean;
            phoneChannels?: string[];
        };
        /** @description Moves this device's session to another business the person belongs to */
        SwitchRequest: {
            /** @description The session's current refresh token. It is not rotated: the response carries it back. Required unless the session cookie is on (5.7), which carries it instead. */
            refreshToken?: string;
            /**
             * @description The business to work in; one of the login response's tenantIds.
             * @example shop-7
             */
            tenantId: string;
        };
        UndoEmailChangeRequest: {
            confirmNewPassword: string;
            newPassword: string;
            token: string;
        };
        /** @description Request body for email address verification via One-Time Token */
        VerifyEmailRequest: {
            /**
             * @description The One-Time Token received in the verification email. Single-use and expires after the configured TTL (default 15 minutes).
             * @example ZGFzaGJvYXJkLXRva2VuLWV4YW1wbGUtMTIzNDU2Nzg
             */
            token: string;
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
    acceptInvitation: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcceptInvitationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    changePassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangePasswordRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    undoEmailChange: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UndoEmailChangeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    forgotPassword: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ForgotPasswordSubmitRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LogoutRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    logoutAll: {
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
                content?: never;
            };
        };
    };
    changeMyEmail: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChangeMyEmailRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    requestEmailCode: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MyEmailCodeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["EmailCodeResponse"];
                };
            };
        };
    };
    mySecondFactors: {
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
                    "*/*": components["schemas"]["SecondFactorStatus"];
                };
            };
        };
    };
    startEnrolment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MySecondFactorEnrolmentRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["SecondFactorEnrolmentResponse"];
                };
            };
        };
    };
    renewRecoveryCodes: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RecoveryCodesRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RecoveryCodesResponse"];
                };
            };
        };
    };
    removeFactor: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                kind: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SecondFactorRemovalRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    mySignIn: {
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
                    "*/*": components["schemas"]["SignInDetailsResponse"];
                };
            };
        };
    };
    refresh: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    requestForgotPasswordOtt: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ForgotPasswordRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    requestPasswordChangeOtt: {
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
                content?: never;
            };
        };
    };
    resendVerification: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResendVerificationRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    secondFactor: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SecondFactorRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    beginEnrolment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SecondFactorEnrolmentRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": {
                        [key: string]: string;
                    };
                };
            };
        };
    };
    confirmEnrolment: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SecondFactorConfirmRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["RecoveryCodesResponse"];
                };
            };
        };
    };
    signInMethods: {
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
                    "*/*": components["schemas"]["SignInMethodsResponse"];
                };
            };
        };
    };
    switchBusiness: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SwitchRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "*/*": components["schemas"]["LoginResponse"];
                };
            };
        };
    };
    verifyEmail: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VerifyEmailRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
