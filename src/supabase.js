import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabasePublishableKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

const configurationError = new Error(
    "Supabase is not configured correctly. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your local .env file, then restart Vite."
);

let supabaseClient = null;

if (supabaseUrl && supabasePublishableKey) {
    try {
        supabaseClient = createClient(
            supabaseUrl,
            supabasePublishableKey
        );
    } catch (error) {
        console.error("AI MockHR: Invalid Supabase configuration:", error);
    }
} else {
    console.error(
        "AI MockHR: Supabase environment variables are missing. Create a local .env file with VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY."
    );
}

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

    resetPasswordForEmail: async () => ({
        data: null,
        error: configurationError,
    }),

    signOut: async () => ({
        error: configurationError,
    }),
};

export const supabase = supabaseClient || {
    auth: unavailableAuth,
};
