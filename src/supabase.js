import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

const isConfigured = Boolean(
    supabaseUrl && supabasePublishableKey
);

if (!isConfigured) {
    console.error(
        "AI MockHR: Supabase is not configured. Create a local .env file with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
    );
}

const configurationError = new Error(
    "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file, then restart Vite."
);

const unavailableAuth = {
    getSession: async () => ({
        data: { session: null },
        error: configurationError,
    }),

    onAuthStateChange: () => ({
        data: {
            subscription: {
                unsubscribe: () => {},
            },
        },
    }),

    signInWithPassword: async () => ({
        data: { user: null, session: null },
        error: configurationError,
    }),

    signUp: async () => ({
        data: { user: null, session: null },
        error: configurationError,
    }),

    resend: async () => ({
        data: null,
        error: configurationError,
    }),

    signOut: async () => ({
        error: configurationError,
    }),
};

export const supabase = isConfigured
    ? createClient(supabaseUrl, supabasePublishableKey)
    : { auth: unavailableAuth };
