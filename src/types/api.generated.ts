// Gerado por `bun run gen:api` a partir de http://localhost:4000/docs/openapi.json. Não edite.

export interface paths {
    "/api/v1/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Register a new user */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                        username: string;
                        password: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                accessToken?: string;
                                user?: {
                                    id?: string;
                                    email?: string;
                                    username?: string;
                                    /** @enum {string} */
                                    role?: "user" | "admin";
                                    emailVerified?: boolean;
                                    onboardingComplete?: boolean;
                                    createdAt?: string;
                                };
                                profile?: {
                                    id?: string;
                                    userId?: string;
                                    username?: string;
                                    displayName?: string | null;
                                    avatarUrl?: string | null;
                                    isPrivate?: boolean;
                                };
                                apps?: string[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Login with email or username */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        identifier: string;
                        password: string;
                        /** @default false */
                        rememberMe?: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                accessToken?: string;
                                user?: {
                                    id?: string;
                                    email?: string;
                                    username?: string;
                                    /** @enum {string} */
                                    role?: "user" | "admin";
                                    emailVerified?: boolean;
                                    onboardingComplete?: boolean;
                                    createdAt?: string;
                                };
                                profile?: {
                                    id?: string;
                                    userId?: string;
                                    username?: string;
                                    displayName?: string | null;
                                    avatarUrl?: string | null;
                                    isPrivate?: boolean;
                                };
                                apps?: string[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Refresh access token */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                accessToken?: string;
                                user?: {
                                    id?: string;
                                    email?: string;
                                    username?: string;
                                    /** @enum {string} */
                                    role?: "user" | "admin";
                                    emailVerified?: boolean;
                                    onboardingComplete?: boolean;
                                    createdAt?: string;
                                };
                                profile?: {
                                    id?: string;
                                    userId?: string;
                                    username?: string;
                                    displayName?: string | null;
                                    avatarUrl?: string | null;
                                    isPrivate?: boolean;
                                };
                                apps?: string[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Logout and invalidate refresh token */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/onboarding/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get onboarding status */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                step?: string;
                                user?: {
                                    id?: string;
                                    email?: string;
                                    username?: string;
                                    role?: string;
                                    emailVerified?: boolean;
                                    onboardingComplete?: boolean;
                                    createdAt?: string;
                                    hasPassword?: boolean;
                                };
                                profile?: {
                                    id?: string;
                                    userId?: string;
                                    username?: string;
                                    displayName?: string | null;
                                    avatarUrl?: string | null;
                                    isPrivate?: boolean;
                                };
                                apps?: string[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/onboarding/username": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Set username during OAuth onboarding */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        username: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/onboarding/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create onboarding records (profile, signature, workspace, canvas) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/verify-email": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Verify email address */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/resend-verification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Resend verification email */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/forgot-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request password reset */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: email */
                        email: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/reset-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reset password */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        token: string;
                        password: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/account": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Login methods of the signed-in account */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                hasPassword: boolean;
                                providers: ("github" | "google")[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/change-password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Change or set the password of the signed-in account (other sessions are revoked) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        currentPassword?: string;
                        newPassword: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/github": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Redirect to GitHub OAuth */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/github/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Link GitHub account (start) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/github/link/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Link GitHub account (redirect) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/github/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** GitHub OAuth callback */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/google": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Redirect to Google OAuth */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/google/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Link Google account (start) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/google/link/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Link Google account (redirect) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/google/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Google OAuth callback */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/account/unlink/{provider}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Unlink OAuth provider */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    provider: "github" | "google";
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/{username}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get public profile by username */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                username?: string;
                                displayName?: string | null;
                                bio?: string | null;
                                bioPrivate?: string | null;
                                avatarUrl?: string | null;
                                coverUrl?: string | null;
                                coverSettings?: {
                                    [key: string]: unknown;
                                } | null;
                                socialLinks?: {
                                    [key: string]: unknown;
                                } | null;
                                experiences?: {
                                    [key: string]: unknown;
                                }[];
                                createdAt?: string;
                                isPrivate?: boolean;
                                isFollowing?: boolean | null;
                                followStatus?: string | null;
                                isSelf?: boolean;
                                followersCount?: number;
                                followingCount?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/{username}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get published documents by a specific author */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                    type?: string;
                };
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: unknown[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get own profile */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                username?: string;
                                displayName?: string | null;
                                bio?: string | null;
                                bioPrivate?: string | null;
                                avatarUrl?: string | null;
                                coverUrl?: string | null;
                                coverSettings?: {
                                    [key: string]: unknown;
                                } | null;
                                socialLinks?: {
                                    [key: string]: unknown;
                                } | null;
                                experiences?: {
                                    [key: string]: unknown;
                                }[];
                                createdAt?: string;
                                isPrivate?: boolean;
                                email?: string;
                                emailVerified?: boolean;
                                role?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete own account */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update own profile */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        username?: string;
                        displayName?: string | null;
                        bio?: string | null;
                        bioPrivate?: string | null;
                        /** Format: uri */
                        avatarUrl?: string | null;
                        /** Format: uri */
                        coverUrl?: string | null;
                        coverSettings?: {
                            [key: string]: unknown;
                        } | null;
                        socialLinks?: {
                            twitter?: string;
                            github?: string;
                            linkedin?: string;
                            instagram?: string;
                            bluesky?: string;
                            /** Format: uri */
                            website?: string;
                            youtube?: string;
                            twitch?: string;
                            tiktok?: string;
                            gitlab?: string;
                            codepen?: string;
                            devto?: string;
                            stackoverflow?: string;
                            dribbble?: string;
                            behance?: string;
                            figma?: string;
                            medium?: string;
                            substack?: string;
                            mastodon?: string;
                            threads?: string;
                            discord?: string;
                        } | null;
                        experiences?: {
                            title: string;
                            company: string;
                            location?: string | null;
                            start: string;
                            end: string | null;
                            description?: string | null;
                        }[];
                        isPrivate?: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                username?: string;
                                displayName?: string | null;
                                bio?: string | null;
                                bioPrivate?: string | null;
                                avatarUrl?: string | null;
                                coverUrl?: string | null;
                                coverSettings?: {
                                    [key: string]: unknown;
                                } | null;
                                socialLinks?: {
                                    [key: string]: unknown;
                                } | null;
                                experiences?: {
                                    [key: string]: unknown;
                                }[];
                                createdAt?: string;
                                isPrivate?: boolean;
                                email?: string;
                                emailVerified?: boolean;
                                role?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/documents/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get public document feed */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                    type?: string;
                    author?: string;
                    q?: string;
                    sort?: "recent" | "popular";
                    category?: string;
                    tag?: string;
                    organization?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: {
                                    id?: string;
                                    title?: string;
                                    abstract?: string | null;
                                    coverImageUrl?: string | null;
                                    slug?: string;
                                    publishedAt?: string;
                                    typeName?: string;
                                    author?: {
                                        username?: string;
                                        displayName?: string | null;
                                        avatarUrl?: string | null;
                                    };
                                    authorship?: {
                                        publicIdentifier?: string;
                                    };
                                    likesCount?: number;
                                    category?: {
                                        id?: string;
                                        name?: string;
                                        slug?: string;
                                    } | null;
                                    tags?: {
                                        id?: string;
                                        name?: string;
                                        slug?: string;
                                    }[];
                                    organization?: {
                                        id?: string;
                                        orgname?: string;
                                        name?: string;
                                    } | null;
                                    exerciseLevels?: string[];
                                    isAssessment?: boolean;
                                    style?: {
                                        typography?: string;
                                        paperStyle?: {
                                            [key: string]: unknown;
                                        } | null;
                                        paperTexture?: {
                                            [key: string]: unknown;
                                        } | null;
                                        coverSettings?: {
                                            [key: string]: unknown;
                                        } | null;
                                        cardSettings?: {
                                            [key: string]: unknown;
                                        } | null;
                                    } | null;
                                }[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a new document */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title: string;
                        abstract?: string | null;
                        content?: {
                            [key: string]: unknown;
                        } | null;
                        /** Format: uri */
                        coverImageUrl?: string | null;
                        projectSheet?: {
                            role?: string;
                            year?: string;
                            client?: string;
                            tools?: string[];
                            /** @enum {string} */
                            status?: "inProgress" | "done" | "paused";
                            links?: {
                                label: string;
                                /** Format: uri */
                                url: string;
                            }[];
                        } | null;
                        type: string;
                        slug?: string;
                        categoryId?: string | null;
                        tags?: string[];
                        organizationId?: string | null;
                        /** @enum {string} */
                        typography?: "sans" | "serif" | "mono" | "geometric";
                        paperStyle?: {
                            [key: string]: unknown;
                        } | null;
                        paperTexture?: {
                            [key: string]: unknown;
                        } | null;
                        coverSettings?: {
                            [key: string]: unknown;
                        } | null;
                        cardSettings?: {
                            [key: string]: unknown;
                        } | null;
                        documentHeader?: {
                            [key: string]: unknown;
                        } | null;
                        documentFooter?: {
                            [key: string]: unknown;
                        } | null;
                        documentSignature?: {
                            [key: string]: unknown;
                        } | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                authorId?: string;
                                typeId?: string;
                                typeName?: string;
                                status?: string;
                                title?: string;
                                abstract?: string | null;
                                content?: {
                                    [key: string]: unknown;
                                } | null;
                                coverImageUrl?: string | null;
                                projectSheet?: {
                                    [key: string]: unknown;
                                } | null;
                                isAssessment?: boolean;
                                slug?: string;
                                authorship?: {
                                    authorName?: string;
                                    username?: string;
                                    documentHash?: string;
                                    publicIdentifier?: string;
                                    hmac?: string;
                                    signedAt?: string;
                                } | null;
                                publishedAt?: string | null;
                                createdAt?: string;
                                updatedAt?: string;
                                style?: {
                                    typography?: string;
                                    paperStyle?: {
                                        [key: string]: unknown;
                                    } | null;
                                    paperTexture?: {
                                        [key: string]: unknown;
                                    } | null;
                                    coverSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    cardSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentHeader?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentFooter?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentSignature?: {
                                        [key: string]: unknown;
                                    } | null;
                                };
                                organization?: {
                                    id?: string;
                                    orgname?: string;
                                    name?: string;
                                } | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{username}/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a public document by username and slug */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                title?: string;
                                abstract?: string | null;
                                content?: {
                                    [key: string]: unknown;
                                } | null;
                                coverImageUrl?: string | null;
                                projectSheet?: {
                                    [key: string]: unknown;
                                } | null;
                                isAssessment?: boolean;
                                slug?: string;
                                publishedAt?: string;
                                updatedAt?: string;
                                typeName?: string;
                                author?: {
                                    username?: string;
                                    displayName?: string | null;
                                    avatarUrl?: string | null;
                                };
                                style?: {
                                    typography?: string;
                                    paperStyle?: {
                                        [key: string]: unknown;
                                    } | null;
                                    paperTexture?: {
                                        [key: string]: unknown;
                                    } | null;
                                    coverSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    cardSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentHeader?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentFooter?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentSignature?: {
                                        [key: string]: unknown;
                                    } | null;
                                };
                                authorship?: {
                                    authorName?: string;
                                    username?: string;
                                    documentHash?: string;
                                    publicIdentifier?: string;
                                    hmac?: string;
                                    signedAt?: string;
                                } | null;
                                likes?: {
                                    likesCount?: number;
                                    likedByMe?: boolean | null;
                                };
                                category?: {
                                    id?: string;
                                    name?: string;
                                    slug?: string;
                                } | null;
                                tags?: {
                                    id?: string;
                                    name?: string;
                                    slug?: string;
                                }[];
                                exercises?: {
                                    [key: string]: unknown;
                                }[];
                                organization?: {
                                    id?: string;
                                    orgname?: string;
                                    name?: string;
                                } | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my documents */
        get: {
            parameters: {
                query?: {
                    limit?: number;
                    offset?: number;
                    /** @description Leave this document type out (e.g. contract, listed in its own panel) */
                    excludeType?: string;
                    /** @description Search in the title */
                    q?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                title?: string;
                                abstract?: string | null;
                                status?: string;
                                typeName?: string;
                                slug?: string;
                                coverImageUrl?: string | null;
                                authorship?: {
                                    authorName?: string;
                                    username?: string;
                                    documentHash?: string;
                                    publicIdentifier?: string;
                                    hmac?: string;
                                    signedAt?: string;
                                } | null;
                                publishedAt?: string | null;
                                updatedAt?: string;
                                createdAt?: string;
                                organization?: {
                                    id?: string;
                                    orgname?: string;
                                    name?: string;
                                } | null;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get one of my documents by ID
         * @description Returns a full document owned by the caller (draft, published or archived), including style, category and tags. Used to reopen a document in the editor.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                authorId?: string;
                                typeId?: string;
                                typeName?: string;
                                status?: string;
                                title?: string;
                                abstract?: string | null;
                                content?: {
                                    [key: string]: unknown;
                                } | null;
                                coverImageUrl?: string | null;
                                projectSheet?: {
                                    [key: string]: unknown;
                                } | null;
                                isAssessment?: boolean;
                                slug?: string;
                                authorship?: {
                                    authorName?: string;
                                    username?: string;
                                    documentHash?: string;
                                    publicIdentifier?: string;
                                    hmac?: string;
                                    signedAt?: string;
                                } | null;
                                publishedAt?: string | null;
                                createdAt?: string;
                                updatedAt?: string;
                                style?: {
                                    typography?: string;
                                    paperStyle?: {
                                        [key: string]: unknown;
                                    } | null;
                                    paperTexture?: {
                                        [key: string]: unknown;
                                    } | null;
                                    coverSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    cardSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentHeader?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentFooter?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentSignature?: {
                                        [key: string]: unknown;
                                    } | null;
                                };
                                organization?: {
                                    id?: string;
                                    orgname?: string;
                                    name?: string;
                                } | null;
                                category?: {
                                    id?: string;
                                    name?: string;
                                    slug?: string;
                                } | null;
                                tags?: {
                                    id?: string;
                                    name?: string;
                                    slug?: string;
                                }[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete a document */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a document */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string;
                        abstract?: string | null;
                        content?: {
                            [key: string]: unknown;
                        } | null;
                        /** Format: uri */
                        coverImageUrl?: string | null;
                        projectSheet?: {
                            role?: string;
                            year?: string;
                            client?: string;
                            tools?: string[];
                            /** @enum {string} */
                            status?: "inProgress" | "done" | "paused";
                            links?: {
                                label: string;
                                /** Format: uri */
                                url: string;
                            }[];
                        } | null;
                        type?: string;
                        slug?: string;
                        /** @enum {string} */
                        typography?: "sans" | "serif" | "mono" | "geometric";
                        paperStyle?: {
                            [key: string]: unknown;
                        } | null;
                        paperTexture?: {
                            [key: string]: unknown;
                        } | null;
                        coverSettings?: {
                            [key: string]: unknown;
                        } | null;
                        cardSettings?: {
                            [key: string]: unknown;
                        } | null;
                        documentHeader?: {
                            [key: string]: unknown;
                        } | null;
                        documentFooter?: {
                            [key: string]: unknown;
                        } | null;
                        documentSignature?: {
                            [key: string]: unknown;
                        } | null;
                        categoryId?: string | null;
                        tags?: string[];
                        organizationId?: string | null;
                        /** Format: date-time */
                        baseUpdatedAt?: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                authorId?: string;
                                typeId?: string;
                                typeName?: string;
                                status?: string;
                                title?: string;
                                abstract?: string | null;
                                content?: {
                                    [key: string]: unknown;
                                } | null;
                                coverImageUrl?: string | null;
                                projectSheet?: {
                                    [key: string]: unknown;
                                } | null;
                                isAssessment?: boolean;
                                slug?: string;
                                authorship?: {
                                    authorName?: string;
                                    username?: string;
                                    documentHash?: string;
                                    publicIdentifier?: string;
                                    hmac?: string;
                                    signedAt?: string;
                                } | null;
                                publishedAt?: string | null;
                                createdAt?: string;
                                updatedAt?: string;
                                style?: {
                                    typography?: string;
                                    paperStyle?: {
                                        [key: string]: unknown;
                                    } | null;
                                    paperTexture?: {
                                        [key: string]: unknown;
                                    } | null;
                                    coverSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    cardSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentHeader?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentFooter?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentSignature?: {
                                        [key: string]: unknown;
                                    } | null;
                                };
                                organization?: {
                                    id?: string;
                                    orgname?: string;
                                    name?: string;
                                } | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/documents/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Publish a document */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                authorId?: string;
                                typeId?: string;
                                typeName?: string;
                                status?: string;
                                title?: string;
                                abstract?: string | null;
                                content?: {
                                    [key: string]: unknown;
                                } | null;
                                coverImageUrl?: string | null;
                                projectSheet?: {
                                    [key: string]: unknown;
                                } | null;
                                isAssessment?: boolean;
                                slug?: string;
                                authorship?: {
                                    authorName?: string;
                                    username?: string;
                                    documentHash?: string;
                                    publicIdentifier?: string;
                                    hmac?: string;
                                    signedAt?: string;
                                } | null;
                                publishedAt?: string | null;
                                createdAt?: string;
                                updatedAt?: string;
                                style?: {
                                    typography?: string;
                                    paperStyle?: {
                                        [key: string]: unknown;
                                    } | null;
                                    paperTexture?: {
                                        [key: string]: unknown;
                                    } | null;
                                    coverSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    cardSettings?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentHeader?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentFooter?: {
                                        [key: string]: unknown;
                                    } | null;
                                    documentSignature?: {
                                        [key: string]: unknown;
                                    } | null;
                                };
                                organization?: {
                                    id?: string;
                                    orgname?: string;
                                    name?: string;
                                } | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/document-style-templates/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my style templates */
        get: {
            parameters: {
                query?: {
                    type?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                authorId?: string;
                                name?: string;
                                documentType?: string | null;
                                typography?: string;
                                paperStyle?: {
                                    [key: string]: unknown;
                                } | null;
                                paperTexture?: {
                                    [key: string]: unknown;
                                } | null;
                                documentHeader?: {
                                    [key: string]: unknown;
                                } | null;
                                documentFooter?: {
                                    [key: string]: unknown;
                                } | null;
                                createdAt?: string;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a style template */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        documentType?: string | null;
                        /** @enum {string} */
                        typography: "sans" | "serif" | "mono" | "geometric";
                        paperStyle?: {
                            [key: string]: unknown;
                        } | null;
                        paperTexture?: {
                            [key: string]: unknown;
                        } | null;
                        documentHeader?: {
                            [key: string]: unknown;
                        } | null;
                        documentFooter?: {
                            [key: string]: unknown;
                        } | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/document-style-templates/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a style template */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/exercises": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get exercises for a document */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create an exercise for a document */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        type: "code";
                        /** @enum {string} */
                        level?: "beginner" | "intermediate" | "advanced";
                        data: {
                            prompt: string;
                            /** @enum {string} */
                            language: "javascript" | "typescript";
                            initialCode: string;
                            expectedOutput: string;
                        };
                    } | {
                        /** @enum {string} */
                        type: "quiz";
                        /** @enum {string} */
                        level?: "beginner" | "intermediate" | "advanced";
                        data: {
                            question: string;
                            options: string[];
                            correctIndex: number;
                            explanations: string[];
                            topic?: string | null;
                            code?: {
                                language: string | null;
                                text: string;
                            } | null;
                        };
                    } | {
                        /** @enum {string} */
                        type: "practice";
                        /** @enum {string} */
                        level?: "beginner" | "intermediate" | "advanced";
                        data: {
                            prompt: string;
                            code?: {
                                language: string | null;
                                text: string;
                            } | null;
                            result?: string | null;
                            /** Format: uri */
                            resultImageUrl?: string | null;
                        };
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/exercises/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Put a document's exercises in a new order */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        ids: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/exercises/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete an exercise */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update an exercise */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        type: "code";
                        /** @enum {string} */
                        level?: "beginner" | "intermediate" | "advanced";
                        data: {
                            prompt?: string;
                            /** @enum {string} */
                            language?: "javascript" | "typescript";
                            initialCode?: string;
                            expectedOutput?: string;
                        };
                    } | {
                        /** @enum {string} */
                        type: "quiz";
                        /** @enum {string} */
                        level?: "beginner" | "intermediate" | "advanced";
                        data: {
                            question?: string;
                            options?: string[];
                            correctIndex?: number;
                            explanations?: string[];
                            topic?: string | null;
                            code?: {
                                language: string | null;
                                text: string;
                            } | null;
                        };
                    } | {
                        /** @enum {string} */
                        type: "practice";
                        /** @enum {string} */
                        level?: "beginner" | "intermediate" | "advanced";
                        data: {
                            prompt?: string;
                            code?: {
                                language: string | null;
                                text: string;
                            } | null;
                            result?: string | null;
                            /** Format: uri */
                            resultImageUrl?: string | null;
                        };
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/exercises/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Submit an answer to an exercise */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        type: "code";
                        code: string;
                    } | {
                        /** @enum {string} */
                        type: "quiz";
                        answerIndex: number;
                    } | {
                        /** @enum {string} */
                        type: "practice";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                isCorrect?: boolean;
                                attemptsCount?: number;
                                explanation?: string | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exercises/{id}/submission": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Unmark a practice done by the current profile */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/like": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Toggle like on a document */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                liked?: boolean;
                                likesCount?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/likes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get likes count for a document */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                likesCount?: number;
                                likedByMe?: boolean | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/polls": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a document's polls, with results where the reader may see them */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                pollId?: string;
                                closed?: boolean;
                                totalVotes?: number;
                                myVote?: string[];
                                counts?: {
                                    [key: string]: number;
                                } | null;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/polls/{pollId}/vote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Vote in a poll, or change the vote */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    pollId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        optionIds: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                pollId?: string;
                                closed?: boolean;
                                totalVotes?: number;
                                myVote?: string[];
                                counts?: {
                                    [key: string]: number;
                                } | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/assessment": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Where the current profile stands in a graded tutorial */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                isAuthor?: boolean;
                                questions?: number;
                                minQuestions?: number;
                                retryAt?: string | null;
                                result?: {
                                    documentId?: string;
                                    title?: string;
                                    abstract?: string | null;
                                    publishedAt?: string | null;
                                    author?: {
                                        username?: string;
                                        displayName?: string | null;
                                    } | null;
                                    slug?: string | null;
                                    percent?: number;
                                    submittedAt?: string;
                                    attempts?: number;
                                    levels?: string[];
                                    questions?: {
                                        right?: number;
                                        total?: number;
                                    };
                                    own?: {
                                        isPublic?: boolean;
                                        byLevel?: {
                                            level?: string;
                                            right?: number;
                                            total?: number;
                                        }[];
                                        improve?: {
                                            topic?: string | null;
                                            questions?: {
                                                question?: string;
                                                explanation?: string | null;
                                            }[];
                                        }[];
                                        retryAt?: string | null;
                                    } | null;
                                } | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        /** Make a tutorial graded, or turn it back into practice */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        enabled: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/assessment/attempts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Hand in the answers of a graded tutorial */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        answers: {
                            exerciseId: string;
                            answer: string | null;
                        }[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                isAuthor?: boolean;
                                questions?: number;
                                minQuestions?: number;
                                retryAt?: string | null;
                                result?: {
                                    documentId?: string;
                                    title?: string;
                                    abstract?: string | null;
                                    publishedAt?: string | null;
                                    author?: {
                                        username?: string;
                                        displayName?: string | null;
                                    } | null;
                                    slug?: string | null;
                                    percent?: number;
                                    submittedAt?: string;
                                    attempts?: number;
                                    levels?: string[];
                                    questions?: {
                                        right?: number;
                                        total?: number;
                                    };
                                    own?: {
                                        isPublic?: boolean;
                                        byLevel?: {
                                            level?: string;
                                            right?: number;
                                            total?: number;
                                        }[];
                                        improve?: {
                                            topic?: string | null;
                                            questions?: {
                                                question?: string;
                                                explanation?: string | null;
                                            }[];
                                        }[];
                                        retryAt?: string | null;
                                    } | null;
                                } | null;
                                attempt?: {
                                    percent?: number;
                                };
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/{username}/passport": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Someone's graded tutorials: all of them for their owner, the public ones for anyone else */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                documentId?: string;
                                title?: string;
                                abstract?: string | null;
                                publishedAt?: string | null;
                                author?: {
                                    username?: string;
                                    displayName?: string | null;
                                } | null;
                                slug?: string | null;
                                percent?: number;
                                submittedAt?: string;
                                attempts?: number;
                                levels?: string[];
                                questions?: {
                                    right?: number;
                                    total?: number;
                                };
                                own?: {
                                    isPublic?: boolean;
                                    byLevel?: {
                                        level?: string;
                                        right?: number;
                                        total?: number;
                                    }[];
                                    improve?: {
                                        topic?: string | null;
                                        questions?: {
                                            question?: string;
                                            explanation?: string | null;
                                        }[];
                                    }[];
                                    retryAt?: string | null;
                                } | null;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/passport/{documentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Show a result on the public profile, or take it back */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        isPublic: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/documents/{id}/bookmark": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Whether the current user saved a document */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                bookmarked?: boolean;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Toggle bookmark on a document */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                bookmarked?: boolean;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/bookmarks/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my bookmarks */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: unknown[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get all categories */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                name?: string;
                                slug?: string;
                                description?: string | null;
                                parentId?: string | null;
                                createdAt?: string;
                                documentCount?: number;
                                children?: unknown[];
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a category (admin only) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        description?: string | null;
                        parentId?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                name?: string;
                                slug?: string;
                                description?: string | null;
                                parentId?: string | null;
                                createdAt?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a category by slug */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                name?: string;
                                slug?: string;
                                description?: string | null;
                                parentId?: string | null;
                                createdAt?: string;
                                documentCount?: number;
                                children?: unknown[];
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a category (admin only) */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a category (admin only) */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name?: string;
                        description?: string | null;
                        parentId?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                name?: string;
                                slug?: string;
                                description?: string | null;
                                parentId?: string | null;
                                createdAt?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/tags/popular": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get popular tags sorted by usage */
        get: {
            parameters: {
                query?: {
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                name?: string;
                                slug?: string;
                                documentCount?: number;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/books/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Public book feed (requires auth); with ?author=, that author's published books for their shelf (session optional) */
        get: {
            parameters: {
                query?: {
                    author?: string;
                    cursor?: string;
                    limit?: number;
                    category?: string;
                    tag?: string;
                    q?: string;
                    sort?: "recent" | "popular";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a new book */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title: string;
                        description?: string | null;
                        /** Format: uri */
                        coverImageUrl?: string | null;
                        coverStyle?: {
                            /** @enum {string} */
                            mode: "model" | "plain" | "image";
                            /** @enum {string} */
                            model?: "typographic" | "frame" | "band" | "pattern";
                            /** @enum {string} */
                            face?: "serif" | "sans" | "mono";
                            background?: string;
                            accent?: string;
                            uppercase?: boolean;
                            /** @enum {string} */
                            ornament?: "fleuron" | "diamond" | "star" | "none";
                            /** @enum {string} */
                            bandDirection?: "horizontal" | "diagonal";
                            bandAt?: number;
                            /** @enum {string} */
                            pattern?: "circles" | "grid" | "stripes";
                            seed?: number;
                            wrap?: boolean;
                            /** @enum {string} */
                            layout?: "top" | "center" | "bottom";
                            /** @enum {string} */
                            align?: "left" | "center";
                            /** @enum {string} */
                            shade?: "none" | "soft" | "strong";
                            /** @enum {string} */
                            filter?: "none" | "grayscale" | "sepia";
                            /** @enum {string} */
                            focus?: "top-left" | "top" | "top-right" | "left" | "center" | "right" | "bottom-left" | "bottom" | "bottom-right";
                            /** @enum {string} */
                            logo?: "none" | "center" | "corner";
                            textures?: ("grain" | "veil")[];
                        } | null;
                        /** @enum {string} */
                        face?: "serif" | "sans" | "mono";
                        slug?: string;
                        categoryId?: string | null;
                        tags?: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/books/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The author's own book, draft or published (trail editor) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete a book */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a book */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string;
                        description?: string | null;
                        /** Format: uri */
                        coverImageUrl?: string | null;
                        coverStyle?: {
                            /** @enum {string} */
                            mode: "model" | "plain" | "image";
                            /** @enum {string} */
                            model?: "typographic" | "frame" | "band" | "pattern";
                            /** @enum {string} */
                            face?: "serif" | "sans" | "mono";
                            background?: string;
                            accent?: string;
                            uppercase?: boolean;
                            /** @enum {string} */
                            ornament?: "fleuron" | "diamond" | "star" | "none";
                            /** @enum {string} */
                            bandDirection?: "horizontal" | "diagonal";
                            bandAt?: number;
                            /** @enum {string} */
                            pattern?: "circles" | "grid" | "stripes";
                            seed?: number;
                            wrap?: boolean;
                            /** @enum {string} */
                            layout?: "top" | "center" | "bottom";
                            /** @enum {string} */
                            align?: "left" | "center";
                            /** @enum {string} */
                            shade?: "none" | "soft" | "strong";
                            /** @enum {string} */
                            filter?: "none" | "grayscale" | "sepia";
                            /** @enum {string} */
                            focus?: "top-left" | "top" | "top-right" | "left" | "center" | "right" | "bottom-left" | "bottom" | "bottom-right";
                            /** @enum {string} */
                            logo?: "none" | "center" | "corner";
                            textures?: ("grain" | "veil")[];
                        } | null;
                        /** @enum {string} */
                        face?: "serif" | "sans" | "mono";
                        slug?: string;
                        categoryId?: string | null;
                        tags?: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/books/{username}/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a public book by username and slug */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/books/{id}/progress/{chapterId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update reading progress on a chapter */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    chapterId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/books/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my books */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/books/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Publish a book */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/books/{id}/unpublish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Take a published book back to draft */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/books/{id}/chapters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add a section: a chapter (own text or a published document), front or back matter, or the contents page */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /**
                         * @default chapter
                         * @enum {string}
                         */
                        kind?: "dedication" | "epigraph" | "preface" | "toc" | "chapter" | "afterword" | "acknowledgements" | "about";
                        title?: string | null;
                        documentId?: string;
                        position?: number;
                        introText?: string | null;
                        outroText?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/books/{id}/chapters/{chapterId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a chapter from a book */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    chapterId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a section: title, own text (TipTap JSON), intro/outro, position */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    chapterId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string | null;
                        content?: {
                            [key: string]: unknown;
                        } | null;
                        introText?: string | null;
                        outroText?: string | null;
                        position?: number;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/books/{id}/chapters/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Reorder chapters in a book */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        chapters: {
                            id: string;
                            position: number;
                        }[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/books/{id}/toc": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update table of contents */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        toc: {
                            chapterId: string;
                            title: string;
                            headings: {
                                level: number;
                                text: string;
                                anchor: string;
                            }[];
                        }[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/annotations/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the reader's notes in a trail and/or on a document */
        get: {
            parameters: {
                query?: {
                    trailId?: string;
                    documentId?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                trailId?: string | null;
                                documentId?: string | null;
                                sectionId?: string | null;
                                anchor?: {
                                    exact?: string;
                                    prefix?: string;
                                    suffix?: string;
                                } | null;
                                text?: string;
                                color?: string | null;
                                board?: {
                                    x?: number;
                                    y?: number;
                                } | null;
                                size?: {
                                    w?: number;
                                    h?: number;
                                } | null;
                                visibility?: string;
                                createdAt?: string;
                                updatedAt?: string;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a note */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        trailId?: string | null;
                        documentId?: string | null;
                        sectionId?: string | null;
                        anchor?: {
                            exact: string;
                            prefix: string;
                            suffix: string;
                        } | null;
                        text?: string;
                        color?: string | null;
                        board?: {
                            x: number;
                            y: number;
                        } | null;
                        size?: {
                            w: number;
                            h: number;
                        } | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                trailId?: string | null;
                                documentId?: string | null;
                                sectionId?: string | null;
                                anchor?: {
                                    exact?: string;
                                    prefix?: string;
                                    suffix?: string;
                                } | null;
                                text?: string;
                                color?: string | null;
                                board?: {
                                    x?: number;
                                    y?: number;
                                } | null;
                                size?: {
                                    w?: number;
                                    h?: number;
                                } | null;
                                visibility?: string;
                                createdAt?: string;
                                updatedAt?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/annotations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a note */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a note (text, color, section, anchor, board place or size) */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        sectionId?: string | null;
                        anchor?: {
                            exact: string;
                            prefix: string;
                            suffix: string;
                        } | null;
                        text?: string;
                        color?: string | null;
                        board?: {
                            x: number;
                            y: number;
                        } | null;
                        size?: {
                            w: number;
                            h: number;
                        } | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                trailId?: string | null;
                                documentId?: string | null;
                                sectionId?: string | null;
                                anchor?: {
                                    exact?: string;
                                    prefix?: string;
                                    suffix?: string;
                                } | null;
                                text?: string;
                                color?: string | null;
                                board?: {
                                    x?: number;
                                    y?: number;
                                } | null;
                                size?: {
                                    w?: number;
                                    h?: number;
                                } | null;
                                visibility?: string;
                                createdAt?: string;
                                updatedAt?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** An author's published trails, for their shelf (session optional) */
        get: {
            parameters: {
                query: {
                    author: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a trail (draft) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title: string;
                        description?: string | null;
                        categoryId?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trails/{username}/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a published trail (session optional: progress for a signed-in reader) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trails/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The author's trails */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trails/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The author's own trail, draft or published */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete a trail */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a trail */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string;
                        description?: string | null;
                        categoryId?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Publish a trail */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/{id}/unpublish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Take a trail back to draft (readers' progress stays) */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/{id}/progress/{itemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Mark a document of the trail read */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    itemId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/{id}/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add one of my documents, published or draft */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        documentId: string;
                        sectionId?: string | null;
                        position?: number;
                        introText?: string | null;
                        /** @enum {string|null} */
                        stamp?: "required" | "deliver" | "reviewed" | "optional" | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trails/{id}/items/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Reorder every item of the trail */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        items: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/{id}/items/{itemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove an item */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    itemId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update an item's tab, place, intro or sticker */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    itemId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        sectionId?: string | null;
                        position?: number;
                        introText?: string | null;
                        /** @enum {string|null} */
                        stamp?: "required" | "deliver" | "reviewed" | "optional" | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/trails/{id}/sections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add a tab */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title: string;
                        color?: string | null;
                        position?: number;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/trails/{id}/sections/{sectionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a tab (its items stay, without one) */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    sectionId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a tab */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    sectionId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string;
                        color?: string | null;
                        position?: number;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/highlights/palette": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my highlight palette */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update my highlight palette */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        colors: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/highlights/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my highlights grouped by document */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: {
                                    document?: {
                                        id?: string;
                                        title?: string;
                                        slug?: string;
                                        authorUsername?: string;
                                    };
                                    highlights?: {
                                        id?: string;
                                        profileId?: string;
                                        documentId?: string;
                                        selection?: {
                                            text?: string;
                                            color?: string;
                                            position?: {
                                                nodeIndex?: number;
                                                offsetStart?: number;
                                                offsetEnd?: number;
                                            };
                                        };
                                        annotation?: {
                                            [key: string]: unknown;
                                        } | null;
                                        createdAt?: string;
                                        updatedAt?: string;
                                    }[];
                                }[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/highlights/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a highlight */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a highlight */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        selection?: {
                            text: string;
                            color: string;
                            position: {
                                nodeIndex: number;
                                offsetStart: number;
                                offsetEnd: number;
                            };
                        };
                        annotation?: {
                            [key: string]: unknown;
                        } | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/documents/{id}/highlights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a highlight on a document */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        selection: {
                            text: string;
                            color: string;
                            position: {
                                nodeIndex: number;
                                offsetStart: number;
                                offsetEnd: number;
                            };
                        };
                        annotation?: Record<string, never> | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/documents/{id}/highlights/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my highlights on a document (reading order) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/workspace/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my workspace */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                workspace?: {
                                    id?: string;
                                    ownerId?: string;
                                    type?: string;
                                    name?: string;
                                    isPersonal?: boolean;
                                    colorLabels?: {
                                        [key: string]: string;
                                    } | null;
                                    createdAt?: string;
                                    updatedAt?: string;
                                };
                                counts?: {
                                    notes?: number;
                                    highlights?: number;
                                    journals?: number;
                                };
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/workspace/me/color-labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update color labels on my workspace */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        colorLabels: {
                            [key: string]: string;
                        };
                    } | {
                        /** @enum {object|null} */
                        colorLabels: never | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/notes/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my notes */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                    type?: "text" | "code" | "list";
                    color?: "slate" | "gray" | "zinc" | "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: {
                                    id?: string;
                                    canvasId?: string;
                                    title?: string | null;
                                    content?: string;
                                    type?: string;
                                    language?: string | null;
                                    color?: string;
                                    deletedAt?: string | null;
                                    createdAt?: string;
                                    updatedAt?: string;
                                }[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a note */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string | null;
                        content: string;
                        /**
                         * @default text
                         * @enum {string}
                         */
                        type?: "text" | "code" | "list";
                        language?: string | null;
                        /**
                         * @default yellow
                         * @enum {string}
                         */
                        color?: "slate" | "gray" | "zinc" | "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notes/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a note by ID */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete a note */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a note */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string | null;
                        content?: string;
                        /** @enum {string} */
                        type?: "text" | "code" | "list";
                        language?: string | null;
                        /** @enum {string} */
                        color?: "slate" | "gray" | "zinc" | "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/journals/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my journals */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a journal */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title: string;
                        description?: string | null;
                        /**
                         * @default indigo
                         * @enum {string}
                         */
                        color?: "slate" | "gray" | "zinc" | "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journals/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a journal by ID */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /** Delete a journal */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a journal */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title?: string;
                        description?: string | null;
                        /**
                         * @default indigo
                         * @enum {string}
                         */
                        color?: "slate" | "gray" | "zinc" | "red" | "orange" | "amber" | "yellow" | "lime" | "green" | "emerald" | "teal" | "cyan" | "sky" | "blue" | "indigo" | "violet" | "purple" | "fuchsia" | "pink" | "rose";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/journals/{id}/highlights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Add a highlight to a journal */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        highlightId: string;
                        position?: number;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journals/{id}/highlights/{highlightId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a highlight from a journal */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    highlightId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/journals/{id}/highlights/reorder": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Reorder highlights in a journal */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        highlights: {
                            id: string;
                            position: number;
                        }[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/profiles/{username}/followers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get followers of a profile */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/{username}/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get following list of a profile */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/profiles/{username}/follow": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Follow a profile */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
                /** @description Default Response */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            error?: {
                                [key: string]: unknown;
                            };
                            message?: string;
                        };
                    };
                };
            };
        };
        /** Unfollow a profile */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    username: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/feed/following": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get following feed */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/follows/requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get pending follow requests */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/follows/requests/{id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Accept a follow request */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/follows/requests/{id}/reject": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Reject a follow request */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform-apps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all available platform apps */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                slug?: string;
                                name?: string;
                                description?: string | null;
                                accessMode?: string;
                                iconUrl?: string | null;
                                tagline?: string | null;
                                category?: string | null;
                                isActive?: boolean;
                                canActivate?: boolean;
                                createdAt?: string;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a new platform app (admin only) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        slug: string;
                        name: string;
                        description?: string | null;
                        /**
                         * @default open
                         * @enum {string}
                         */
                        accessMode?: "open" | "beta";
                        /** Format: uri */
                        iconUrl?: string | null;
                        tagline?: string | null;
                        category?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform-apps/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List apps activated by current user */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                appId?: string;
                                activatedAt?: string;
                                slug?: string;
                                name?: string;
                                description?: string | null;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Activate apps for current user */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        apps: string[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform-apps/me/{appId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Deactivate an app */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    appId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/platform-apps/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update a platform app (admin only) */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name?: string;
                        description?: string | null;
                        /** @enum {string} */
                        accessMode?: "open" | "beta";
                        /** Format: uri */
                        iconUrl?: string | null;
                        tagline?: string | null;
                        category?: string | null;
                        isActive?: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        trace?: never;
    };
    "/api/v1/platform-apps/{appId}/invites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List invites for a beta app (admin only) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    appId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        /** Authorize a profile for a beta app (admin only) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    appId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        profileId: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/canvas/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get user's canvas with all notes and positions */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/canvas/me/positions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Batch update note positions on canvas */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        positions: {
                            noteId: string;
                            x: number;
                            y: number;
                            w?: number;
                            h?: number;
                            z?: number;
                        }[];
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/memory/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Semantic search across indexed content */
        get: {
            parameters: {
                query: {
                    q: string;
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/memory/related/{sourceType}/{sourceId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get related items for a specific content piece */
        get: {
            parameters: {
                query?: {
                    limit?: number;
                };
                header?: never;
                path: {
                    sourceType: "note" | "document" | "journal_highlight" | "book_chapter";
                    sourceId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/memory/digest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get weekly connections digest */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/servers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my chat servers */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a chat server (admin only) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        /** Format: uri */
                        iconUrl?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/servers/all": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all chat servers with member counts (admin only) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/servers/{serverId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a chat server with its channels */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/servers/{serverId}/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List members of a chat server */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Add a member to a chat server */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        profileId: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/servers/{serverId}/members/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a member from a chat server */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                    memberId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Approve or reject a pending chat server member */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                    memberId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        status: "accepted" | "rejected";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/chat/servers/{serverId}/channels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List channels of a chat server */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: unknown[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Create a channel in a chat server */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    serverId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        /**
                         * @default text
                         * @enum {string}
                         */
                        type?: "text";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/channels/{channelId}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List messages in a channel */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                };
                header?: never;
                path: {
                    channelId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: unknown[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        /** Send a message to a channel */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    channelId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        content: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/chat/messages/{messageId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Soft delete a message */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    messageId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        /** Edit a message */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    messageId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        content: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/chat/ws-ticket": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a WebSocket connection ticket */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                ticket?: string;
                                expiresIn?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/org/{orgname}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a public organization by orgname
         * @description Private organizations are only returned to accepted members; otherwise a 404 is returned.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    orgname: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                ownerId?: string;
                                name?: string;
                                orgname?: string;
                                description?: string | null;
                                isPrivate?: boolean;
                                createdAt?: string;
                                updatedAt?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/org/{orgname}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the published documents of an organization
         * @description Private organizations answer 404 for everyone but their accepted members. Documents of private authors follow the same rule as the public feed.
         */
        get: {
            parameters: {
                query?: {
                    cursor?: string;
                    limit?: number;
                    type?: string;
                    sort?: "recent" | "popular";
                };
                header?: never;
                path: {
                    orgname: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                items?: {
                                    id?: string;
                                    title?: string;
                                    abstract?: string | null;
                                    coverImageUrl?: string | null;
                                    slug?: string;
                                    publishedAt?: string;
                                    typeName?: string;
                                    author?: {
                                        username?: string;
                                        displayName?: string | null;
                                        avatarUrl?: string | null;
                                    };
                                    authorship?: {
                                        publicIdentifier?: string;
                                    };
                                    likesCount?: number;
                                    category?: {
                                        id?: string;
                                        name?: string;
                                        slug?: string;
                                    } | null;
                                    tags?: {
                                        id?: string;
                                        name?: string;
                                        slug?: string;
                                    }[];
                                    organization?: {
                                        id?: string;
                                        orgname?: string;
                                        name?: string;
                                    } | null;
                                    exerciseLevels?: string[];
                                    isAssessment?: boolean;
                                    style?: {
                                        typography?: string;
                                        paperStyle?: {
                                            [key: string]: unknown;
                                        } | null;
                                        paperTexture?: {
                                            [key: string]: unknown;
                                        } | null;
                                        coverSettings?: {
                                            [key: string]: unknown;
                                        } | null;
                                        cardSettings?: {
                                            [key: string]: unknown;
                                        } | null;
                                    } | null;
                                }[];
                                nextCursor?: string | null;
                                total?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create an organization */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        orgname: string;
                        description?: string | null;
                        /** @default false */
                        isPrivate?: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                ownerId?: string;
                                name?: string;
                                orgname?: string;
                                description?: string | null;
                                isPrivate?: boolean;
                                createdAt?: string;
                                updatedAt?: string;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List organizations where I am an accepted member */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                ownerId?: string;
                                name?: string;
                                orgname?: string;
                                description?: string | null;
                                isPrivate?: boolean;
                                createdAt?: string;
                                updatedAt?: string;
                                myRole?: string;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations/{id}/invite": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Invite a profile to an organization
         * @description Owner/admin only. Creates a pending membership.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        profileId: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                orgId?: string;
                                profileId?: string;
                                role?: string;
                                status?: string;
                                invitedBy?: string | null;
                                requestedAt?: string;
                                decidedAt?: string | null;
                                username?: string;
                                displayName?: string | null;
                                avatarUrl?: string | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations/{id}/decide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Accept or reject my pending invitation */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        decision: "accepted" | "rejected";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                orgId?: string;
                                profileId?: string;
                                role?: string;
                                status?: string;
                                invitedBy?: string | null;
                                requestedAt?: string;
                                decidedAt?: string | null;
                                username?: string;
                                displayName?: string | null;
                                avatarUrl?: string | null;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations/{id}/members/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Leave an organization
         * @description Any member can leave. The owner cannot.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations/{id}/members/{profileId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Remove a member from an organization
         * @description Owner/admin only. The owner cannot be removed.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    profileId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {object|null} */
                            data?: never | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/organizations/{id}/members": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List accepted members of an organization
         * @description Only accepted members of the organization can list.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                orgId?: string;
                                profileId?: string;
                                role?: string;
                                status?: string;
                                invitedBy?: string | null;
                                requestedAt?: string;
                                decidedAt?: string | null;
                                username?: string;
                                displayName?: string | null;
                                avatarUrl?: string | null;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/overview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Admin dashboard overview (admin only) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List users with filters (admin only) */
        get: {
            parameters: {
                query?: {
                    search?: string;
                    role?: "user" | "admin";
                    page?: number;
                    limit?: number;
                    deleted?: "true" | "false";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/platform-apps": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all platform apps (admin only, includes inactive) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                id?: string;
                                slug?: string;
                                name?: string;
                                description?: string | null;
                                accessMode?: string;
                                iconUrl?: string | null;
                                tagline?: string | null;
                                category?: string | null;
                                isActive?: boolean;
                                createdAt?: string;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get user detail (admin only) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/admin/users/{id}/role": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update user role (admin only) */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        role: "user" | "admin";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        trace?: never;
    };
    "/api/v1/uploads/": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Upload an image (multipart field "file"); stored as optimized WebP */
        post: {
            parameters: {
                query: {
                    purpose: "editor" | "avatar" | "logo";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                url?: string;
                                width?: number;
                                height?: number;
                                bytes?: number;
                            };
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/invoices/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a sent quote or invoice through its public link */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/invoices/{token}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Approve or reject a quote through its public link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        decision: "approve";
                        name: string;
                        acceptContract: boolean;
                    } | {
                        /** @enum {string} */
                        decision: "reject";
                        reason: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/brand": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the brand of an owner */
        get: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        /** Save the brand of an owner (owners and admins) */
        put: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** Format: uri */
                        logoUrl: string | null;
                        businessName: string;
                        taxId: string;
                        email: "" | string;
                        phone: string;
                        address: string;
                        paymentInstructions: string;
                        pixKey: string;
                        pixCity: string;
                        defaultTerms: string;
                        footerNote: string;
                        defaultHourlyRateCents: number;
                        currency: string;
                        /** @enum {string} */
                        paperTexture: "none" | "dots" | "grid";
                        /** @default false */
                        showComplexity?: boolean;
                        /** @default false */
                        showContingency?: boolean;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/clients": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List clients of an owner */
        get: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        /** Create a client */
        post: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        email: "" | string;
                        taxId: string;
                        address: string;
                        notes: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/clients/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a client (owners and admins) */
        delete: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        /** Update a client */
        patch: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        name: string;
                        email: "" | string;
                        taxId: string;
                        address: string;
                        notes: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        trace?: never;
    };
    "/api/v1/invoices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List quotes and invoices of an owner */
        get: {
            parameters: {
                query: {
                    owner: string;
                    filter?: "all" | "quotes" | "invoices" | "pending" | "overdue";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        /** Create a draft quote or invoice */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        owner: string;
                        /** @enum {string} */
                        kind: "quote" | "invoice";
                        /** @default  */
                        projectName?: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/rates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Daily ECB exchange rates for a base currency (null when unavailable) */
        get: {
            parameters: {
                query: {
                    base: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Receivable, overdue and received totals per currency */
        get: {
            parameters: {
                query: {
                    owner: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a quote or invoice */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        /** Save a draft */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        clientId: string | null;
                        projectName: string;
                        description: string;
                        contingencyPct: number;
                        /** @enum {string} */
                        discountType: "percent" | "fixed";
                        discountValue: number;
                        taxLabel: string;
                        taxPct: number;
                        /** @enum {string} */
                        taxMode: "add" | "withhold";
                        hoursPerDay: number;
                        currency: string;
                        issueDate: string;
                        dueDate: string | null;
                        validUntil: string | null;
                        terms: string;
                        notes: string;
                        items: {
                            id: string;
                            /** @enum {string} */
                            type: "hourly" | "fixed";
                            name: string;
                            hours: number;
                            /** @enum {string} */
                            complexity: "low" | "medium" | "high";
                            quantity: number;
                            unitPriceCents: number;
                        }[];
                        contractDocumentId: string | null;
                        contractTitle: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        post?: never;
        /** Delete a draft */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send: freeze snapshots and create the public link (owners and admins) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Duplicate into a new draft */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/convert": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Turn an approved quote into an invoice draft */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark as paid or void */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        status: "paid" | "void";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/payments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Record a payment */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        date: string;
                        amountCents: number;
                        /** @enum {string} */
                        method: "pix" | "transfer" | "cash" | "card" | "other";
                        note: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/payments/{paymentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a payment */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    paymentId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/invoices/{id}/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Revoke or regenerate the public link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        action: "revoke" | "regenerate";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/contracts/{token}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read a sent contract through its public link */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/contracts/{token}/seen": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Record the first view of the public link (the author's own visits do not count) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/contracts/{token}/sign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Sign the frozen copy through the public link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        hash: string;
                        name: string;
                        taxId: string;
                        /** @enum {boolean} */
                        accept: true;
                        code?: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/contracts/{token}/code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Email a code to the link's party, when it signs with one */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        hash: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/contracts/{token}/decline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Decline the contract through the public link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    token: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        hash: string;
                        reason: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/seals/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Verify a contract seal by its code */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/seal-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The platform's seal public keys (Ed25519, SPKI DER base64) */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts/to-sign": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Contracts waiting for the caller's signature */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the caller's contract documents with their sending state */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts/{documentId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the sending state of a contract document */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        /** Save the contract fields (parties, value, dates) */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        parties: {
                            /** @enum {string} */
                            role: "contractor" | "client" | "witness";
                            name: string;
                            taxId: string;
                            /** @enum {string} */
                            idType?: "cpf" | "cnpj" | "rg" | "passport" | "other";
                            id?: string;
                            username?: string;
                            email: "" | string;
                            emailCode?: boolean;
                            address: string;
                        }[];
                        amountCents: number | null;
                        currency: string;
                        paymentTerms: string;
                        startsAt: string | null;
                        endsAt: string | null;
                        signBy: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts/{documentId}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Freeze a new version and create the public link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts/{documentId}/external": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Attach the current version signed outside (multipart PDF field "file") */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts/{documentId}/external/{fileId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Download a signed PDF attached by the author */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                    fileId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/contracts/{documentId}/link": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Revoke or regenerate the public link */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    documentId: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        /** @enum {string} */
                        action: "revoke" | "regenerate";
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/tree": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The notebook page tree */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/archived": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Archived pages, one entry for each archiving */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Search the notebook pages, title and text */
        get: {
            parameters: {
                query: {
                    q: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Links between the notebook pages */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/reading": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The reader's notes on documents, by document */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/documents/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Where a filed document is now */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/pages/{id}/backlinks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Pages that link to this one, with the paragraphs where they do */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            }[];
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/pages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create a page (optionally inside another) */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        title: string;
                        parentId?: string | null;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/pages/{id}/move": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Move a page to a parent and position */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        parentId: string | null;
                        position: number;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/notebook/pages/{id}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Archive a page and its children */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/notebook/pages/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Restore an archived page and what was archived with it */
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v1/notebook/pages/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete an archived page and what was archived with it, for good */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notebook/pages/{id}/sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** File a passage of a published document at the end of a page */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": {
                        username: string;
                        slug: string;
                        quote: {
                            exact: string;
                            /** @default  */
                            prefix?: string;
                            /** @default  */
                            suffix?: string;
                        };
                        comment?: string;
                    };
                };
            };
            responses: {
                /** @description Default Response */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            data?: {
                                [key: string]: unknown;
                            } | null;
                            /** @enum {object|null} */
                            error?: never | null;
                            message?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Default Response */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
            };
        };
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
    schemas: never;
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
