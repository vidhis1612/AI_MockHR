import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import authHandler from "./api/auth.js";
import agentHandler from "./api/agent.js";
import interviewHandler from "./api/interview.js";
import localEvaluateHandler from "./api/local-evaluate.js";

function localApiPlugin(mode) {
    const env = loadEnv(mode, process.cwd(), "");

    // Server-only values are copied into process.env for the local API handlers.
    for (const key of [
        "GEMINI_API_KEY",
        "GEMINI_MODEL",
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

    const createLocalResponse = (res) => {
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

        return wrappedResponse;
    };

    const parseRequestBody = async (req) => {
        const chunks = [];

        for await (const chunk of req) {
            chunks.push(Buffer.from(chunk));
        }

        const rawBody = Buffer.concat(chunks).toString("utf8");
        return rawBody ? JSON.parse(rawBody) : {};
    };

    const registerApiRoute = (server, route, handler) => {
        server.middlewares.use(route, async (req, res, next) => {
            if (req.method !== "POST") {
                return next();
            }

            try {
                req.body = await parseRequestBody(req);
                await handler(req, createLocalResponse(res));
            } catch (error) {
                console.error(`AI MockHR local API error (${route}):`, error);

                if (!res.headersSent) {
                    res.statusCode = 500;
                    res.setHeader("Content-Type", "application/json");
                    res.setHeader("Cache-Control", "no-store");
                    res.end(
                        JSON.stringify({
                            error: "Local AI MockHR API request failed.",
                        })
                    );
                }
            }
        });
    };

    return {
        name: "ai-mockhr-local-api",
        configureServer(server) {
            registerApiRoute(server, "/api/auth", authHandler);
            registerApiRoute(server, "/api/agent", agentHandler);
            registerApiRoute(server, "/api/interview", interviewHandler);
            registerApiRoute(server, "/api/local-evaluate", localEvaluateHandler);
        },
    };
}

export default defineConfig(({ mode }) => ({
    plugins: [react(), localApiPlugin(mode)],
}));
