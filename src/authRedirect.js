export const PRODUCTION_AUTH_REDIRECT_URL = "https://ai-mock-hr.vercel.app";

export function getAuthRedirectUrl({
    configuredUrl = "",
    isProduction = false,
    origin = "",
} = {}) {
    const fallbackUrl = isProduction
        ? PRODUCTION_AUTH_REDIRECT_URL
        : String(origin || "").trim() || PRODUCTION_AUTH_REDIRECT_URL;
    const candidate = String(configuredUrl || "").trim() || fallbackUrl;

    try {
        const url = new URL(candidate);
        const isSecure = url.protocol === "https:";
        const isLocalDevelopment =
            url.protocol === "http:" &&
            ["localhost", "127.0.0.1"].includes(url.hostname);

        if (!isSecure && !isLocalDevelopment) {
            return PRODUCTION_AUTH_REDIRECT_URL;
        }

        return url.origin;
    } catch {
        return PRODUCTION_AUTH_REDIRECT_URL;
    }
}
