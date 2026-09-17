import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import interviewHandler from "./api/interview.js";

function localApiPlugin(mode) {
    const env = loadEnv(mode, process.cwd(), "");

    // The AI key is server-only. It is never exposed through import.meta.env.
    for (const key of [
        "OPENAI_API_KEY",
        "OPENAI_MODEL",
        "SUPABASE_URL",
        "SUPABASE_PUBLISHABLE_KEY",
        "VITE_SUPABASE_URL",
        "VITE_SUPABASE_PUBLISHABLE_KEY",
    ]) {
        if (env[key]) {
            process.env[key] = env[key];
        }
    }

    return {
        name: "ai-mockhr-local-api",
        configureServer(server) {
            server.middlewares.use("/api/interview", async (req, res, next) => {
                if (req.method !== "POST") {
                    return next();
                }

                try {
                    const chunks = [];

                    for await (const chunk of req) {
                        chunks.push(Buffer.from(chunk));
                    }

                    const rawBody = Buffer.concat(chunks).toString("utf8");
                    req.body = rawBody ? JSON.parse(rawBody) : {};

                    const response = {
                        statusCode: 200,
                        headers: {},
                    };

                    const wrappedResponse = {
                        status(code) {
                            response.statusCode = code;
                            return wrappedResponse;
                        },
                        setHeader(name, value) {
                            response.headers[name] = value;
                            return wrappedResponse;
                        },
                        end(body = "") {
                            res.writeHead(response.statusCode, response.headers);
                            res.end(body);
                        },
                    };

                    await interviewHandler(req, wrappedResponse);
                } catch (error) {
                    console.error("AI MockHR local API error:", error);

                    if (!res.headersSent) {
                        res.statusCode = 500;
                        res.setHeader("Content-Type", "application/json");
                        res.end(
                            JSON.stringify({
                                error: "Local AI interviewer request failed.",
                            })
                        );
                    }
                }
            });
        },
    };
}

export default defineConfig(({ mode }) => ({
    plugins: [react(), localApiPlugin(mode)],
}));
