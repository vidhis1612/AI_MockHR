import test from "node:test";
import assert from "node:assert/strict";
import {
    getAuthRedirectUrl,
    PRODUCTION_AUTH_REDIRECT_URL,
} from "../src/authRedirect.js";

test("production auth emails always use the canonical production origin", () => {
    assert.equal(
        getAuthRedirectUrl({
            isProduction: true,
            origin: "https://ai-mock-hr-git-feature.vercel.app",
        }),
        PRODUCTION_AUTH_REDIRECT_URL
    );
});

test("a configured redirect URL is normalized to its origin", () => {
    assert.equal(
        getAuthRedirectUrl({
            configuredUrl: "https://ai-mock-hr.vercel.app/some-preview-path/",
            isProduction: false,
            origin: "http://localhost:5173",
        }),
        "https://ai-mock-hr.vercel.app"
    );
});

test("local development keeps the local origin", () => {
    assert.equal(
        getAuthRedirectUrl({
            isProduction: false,
            origin: "http://localhost:5173/",
        }),
        "http://localhost:5173"
    );
});

test("invalid redirect overrides fall back to the production origin", () => {
    assert.equal(
        getAuthRedirectUrl({
            configuredUrl: "javascript:alert(1)",
            isProduction: false,
            origin: "http://localhost:5173",
        }),
        PRODUCTION_AUTH_REDIRECT_URL
    );
});
