// Public project URL copied from the AI-MockHR Supabase dashboard. If a stale or
// mistyped Vercel URL fails DNS resolution, retry against this known project.
// The publishable key remains environment-only and must belong to this project.
const KNOWN_SUPABASE_URL = "https://ruutwqzvzdphxcavhezo.supabase.co";

const send = (res, status, body) => {
    res.status(status);
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
};

const getEnvironment = () => ({
    supabaseUrl: (
        process.env.SUPABASE_URL ||
        process.env.SUPABASE_PROJECT_URL ||
        process.env.VITE_SUPABASE_URL ||
        process.env.VITE_SUPABASE_PROJECT_URL ||
        ""
    )
        .trim()
        .replace(/\/+$/, ""),
    supabaseKey: (
        process.env.SUPABASE_PUBLISHABLE_KEY ||
        process.env.SUPABASE_ANON_KEY ||
        process.env.SUPABASE_KEY ||
        process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
        process.env.VITE_SUPABASE_ANON_KEY ||
        process.env.VITE_SUPABASE_KEY ||
        ""
    ).trim(),
});

const isValidSupabaseUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === "https:" && url.hostname.endsWith(".supabase.co");
    } catch {
        return false;
    }
};

const readBody = (req) => {
    if (!req.body) return {};
    if (typeof req.body === "object") return req.body;
    try {
        return JSON.parse(req.body);
    } catch {
        throw new Error("Invalid JSON request body.");
    }
};

const supabaseRequest = async ({ supabaseUrl, supabaseKey, path, method = "POST", body, accessToken }) => {
    const headers = {
        apikey: supabaseKey,
        "Content-Type": "application/json",
    };

    if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const requestOptions = {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
    };

    try {
        let response;

        try {
            response = await fetch(`${supabaseUrl}${path}`, requestOptions);
        } catch (error) {
            const cause = error?.cause || error;
            const code = String(cause?.code || "").toUpperCase();
            const message = String(cause?.message || "").toLowerCase();
            const isDnsFailure =
                code === "ENOTFOUND" ||
                code === "EAI_AGAIN" ||
                message.includes("dns") ||
                message.includes("getaddrinfo");

            if (!isDnsFailure || supabaseUrl === KNOWN_SUPABASE_URL) {
                throw error;
            }

            console.warn("AI MockHR auth: configured Supabase host failed DNS; retrying the dashboard project URL.", {
                configuredHost: new URL(supabaseUrl).hostname,
                fallbackHost: new URL(KNOWN_SUPABASE_URL).hostname,
            });

            response = await fetch(`${KNOWN_SUPABASE_URL}${path}`, requestOptions);
        }

        const text = await response.text();
        let data = {};

        try {
            data = text ? JSON.parse(text) : {};
        } catch {
            data = { message: text || "Supabase returned an empty response." };
        }

        return { response, data };
    } finally {
        clearTimeout(timeout);
    }
};

export default async function handler(req, res) {
    if (req.method !== "POST") {
        return send(res, 405, { error: "Method not allowed." });
    }

    const { supabaseUrl, supabaseKey } = getEnvironment();

    if (!supabaseUrl || !supabaseKey) {
        return send(res, 500, {
            error: "Server Supabase configuration is missing. Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY in Vercel (the VITE_ versions also work as a fallback).",
        });
    }

    if (!isValidSupabaseUrl(supabaseUrl)) {
        return send(res, 500, {
            error: "The server Supabase URL is invalid. It must be an HTTPS *.supabase.co project URL.",
        });
    }

    let body;

    try {
        body = readBody(req);
    } catch (error) {
        return send(res, 400, { error: error.message });
    }

    const action = String(body.action || "");

    try {
        if (action === "signIn") {
            const email = String(body.email || "").trim().toLowerCase();
            const password = String(body.password || "");

            if (!email || !password) {
                return send(res, 400, {
                    error: "Email and password are required.",
                });
            }

            const { response, data } = await supabaseRequest({
                supabaseUrl,
                supabaseKey,
                path: "/auth/v1/token?grant_type=password",
                body: { email, password },
            });

            if (!response.ok) {
                console.error("Supabase sign-in failed:", {
                    status: response.status,
                    code: data?.code || data?.error_code,
                    message: data?.msg || data?.message || data?.error,
                });

                return send(res, response.status, {
                    error:
                        data?.msg ||
                        data?.message ||
                        data?.error_description ||
                        "Unable to sign in.",
                    code: data?.code || data?.error_code || "",
                });
            }

            return send(res, 200, {
                access_token: data.access_token,
                refresh_token: data.refresh_token,
                expires_in: data.expires_in,
                expires_at: data.expires_at,
                token_type: data.token_type,
                user: data.user,
            });
        }

        if (action === "signUp") {
            const email = String(body.email || "").trim().toLowerCase();
            const password = String(body.password || "");
            const name = String(body.name || "").trim();
            const redirectTo = String(body.redirectTo || "").trim();

            if (!email || !password || !name) {
                return send(res, 400, {
                    error: "Name, email, and password are required.",
                });
            }

            const signupBody = {
                email,
                password,
                data: { name },
            };

            if (redirectTo) signupBody.redirect_to = redirectTo;

            const { response, data } = await supabaseRequest({
                supabaseUrl,
                supabaseKey,
                path: "/auth/v1/signup",
                body: signupBody,
            });

            if (!response.ok) {
                return send(res, response.status, {
                    error:
                        data?.msg ||
                        data?.message ||
                        data?.error_description ||
                        "Unable to create your account.",
                    code: data?.code || data?.error_code || "",
                });
            }

            return send(res, 200, {
                access_token: data.access_token || null,
                refresh_token: data.refresh_token || null,
                expires_in: data.expires_in || null,
                expires_at: data.expires_at || null,
                token_type: data.token_type || null,
                user: data.user || null,
            });
        }

        if (action === "recover") {
            const email = String(body.email || "").trim().toLowerCase();
            const redirectTo = String(body.redirectTo || "").trim();

            if (!email) {
                return send(res, 400, { error: "Email is required." });
            }

            const recoverBody = { email };
            if (redirectTo) recoverBody.redirect_to = redirectTo;

            const { response, data } = await supabaseRequest({
                supabaseUrl,
                supabaseKey,
                path: "/auth/v1/recover",
                body: recoverBody,
            });

            if (!response.ok) {
                return send(res, response.status, {
                    error:
                        data?.msg ||
                        data?.message ||
                        data?.error_description ||
                        "Unable to send the password reset email.",
                    code: data?.code || data?.error_code || "",
                });
            }

            return send(res, 200, { ok: true });
        }

        if (action === "updatePassword") {
            const accessToken = String(body.accessToken || "").trim();
            const password = String(body.password || "");

            if (!accessToken || !password) {
                return send(res, 400, {
                    error: "A valid recovery session and new password are required.",
                });
            }

            const { response, data } = await supabaseRequest({
                supabaseUrl,
                supabaseKey,
                path: "/auth/v1/user",
                method: "PUT",
                body: { password },
                accessToken,
            });

            if (!response.ok) {
                return send(res, response.status, {
                    error:
                        data?.msg ||
                        data?.message ||
                        data?.error_description ||
                        "Unable to update your password.",
                    code: data?.code || data?.error_code || "",
                });
            }

            return send(res, 200, { ok: true, user: data });
        }

        return send(res, 400, { error: "Unknown authentication action." });
    } catch (error) {
        console.error("AI MockHR auth API error:", error);

        const cause = error?.cause || error;
        const code = String(cause?.code || "").toUpperCase();
        const message = String(cause?.message || "").toLowerCase();

        if (cause?.name === "AbortError") {
            return send(res, 504, {
                error: "Supabase authentication timed out after 15 seconds. Check that the Supabase project is active and reachable.",
                code: "SUPABASE_TIMEOUT",
            });
        }

        if (
            code === "ENOTFOUND" ||
            code === "EAI_AGAIN" ||
            code === "ECONNREFUSED" ||
            message.includes("dns") ||
            message.includes("getaddrinfo")
        ) {
            return send(res, 502, {
                error: "The authentication server could not resolve or connect to the configured Supabase project. Check VITE_SUPABASE_URL/SUPABASE_URL and that the Supabase project is active.",
                code: "SUPABASE_NETWORK_ERROR",
            });
        }

        return send(res, 502, {
            error: "AI MockHR could not reach Supabase from the server. Check the Supabase project URL, publishable key, and project status.",
            code: "SUPABASE_CONNECTION_ERROR",
        });
    }
}
