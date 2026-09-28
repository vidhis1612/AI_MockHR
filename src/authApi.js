export async function authRequest(action, payload = {}) {
    let response;

    try {
        response = await fetch("/api/auth", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ action, ...payload }),
        });
    } catch (error) {
        const networkError = new Error(
            "AI MockHR could not reach its authentication server. Please refresh the page and try again."
        );
        networkError.code = "AUTH_NETWORK_ERROR";
        networkError.cause = error;
        throw networkError;
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(
            data?.error || "Authentication request failed. Please try again."
        );
        error.code = data?.code || `HTTP_${response.status}`;
        error.status = response.status;
        throw error;
    }

    return data;
}

export async function applySession(supabase, session) {
    if (!session?.access_token || !session?.refresh_token) {
        return {
            data: { session: null, user: session?.user || null },
            error: new Error("Authentication did not return a complete session."),
        };
    }

    return supabase.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
    });
}
