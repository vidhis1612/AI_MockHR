import { createClient } from "@supabase/supabase-js";

const rawSupabaseUrl = (
    import.meta.env.VITE_SUPABASE_URL ||
    import.meta.env.VITE_SUPABASE_PROJECT_URL ||
    ""
).trim();

const supabasePublishableKey = (
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_KEY ||
    ""
).trim();

const isPlaceholder = (value, placeholder) =>
    !value || value === placeholder || value.includes("YOUR_PROJECT_REF");

const supabaseUrl = rawSupabaseUrl?.replace(/\/+$/, "");

const configurationError = new Error(
    "Supabase is not configured correctly for this deployment. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy."
);

const invalidUrlError = new Error(
    "The configured VITE_SUPABASE_URL is invalid. It must be the HTTPS URL of your Supabase project."
);

const hasMissingConfiguration =
    isPlaceholder(supabaseUrl, "https://YOUR_PROJECT_REF.supabase.co") ||
    isPlaceholder(supabasePublishableKey, "sb_publishable_your_key_here");

let supabaseClient = null;

if (!hasMissingConfiguration) {
    try {
        const parsedUrl = new URL(supabaseUrl);

        if (
            parsedUrl.protocol !== "https:" ||
            !parsedUrl.hostname.endsWith(".supabase.co")
        ) {
            throw invalidUrlError;
        }

        supabaseClient = createClient(supabaseUrl, supabasePublishableKey, {
            auth: {
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: true,
            },
        });
    } catch (error) {
        console.error("AI MockHR: Invalid Supabase configuration:", error);
    }
} else {
    console.error(
        "AI MockHR: Supabase environment variables are missing or still contain example values."
    );
}

const unavailableError = () =>
    hasMissingConfiguration ? configurationError : invalidUrlError;

const unavailableAuth = {
    getSession: async () => ({
        data: { session: null },
        error: unavailableError(),
    }),

    onAuthStateChange: () => ({
        data: {
            subscription: {
                unsubscribe: () => {},
            },
        },
    }),

    setSession: async () => ({
        data: { session: null, user: null },
        error: unavailableError(),
    }),

    signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: unavailableError(),
    }),

    signUp: async () => ({
        data: { user: null, session: null },
        error: unavailableError(),
    }),

    resend: async () => ({
        data: null,
        error: unavailableError(),
    }),

    resetPasswordForEmail: async () => ({
        data: null,
        error: unavailableError(),
    }),

    updateUser: async () => ({
        data: { user: null },
        error: unavailableError(),
    }),

    signOut: async () => ({
        error: unavailableError(),
    }),
};

export const isSupabaseConfigured = Boolean(supabaseClient);

export const supabase = supabaseClient || {
    auth: unavailableAuth,
};
