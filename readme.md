# AI MockHR

AI MockHR is an interview-practice web application built with React, Vite, and serverless APIs. Candidates can practice role-based questions, receive feedback on their answers, and review previous interviews.

## Current functionality

- Email/password sign-up, sign-in, recovery, and password updates through Supabase Auth
- Interview setup by job role, interview type, experience, and difficulty
- PDF resume text extraction for personalized interview context (text-based PDFs, up to 5 MB)
- Four multiple-choice questions and six open-ended questions per interview
- AI-assisted question generation and answer assessment, with a local assessment fallback when the primary evaluator is unavailable
- Detailed results, interview history, progress statistics, and AI career coaching
- Light/dark theme

**Important:** AI assessment is coaching feedback, not an objective measure of employment suitability. A fallback assessment is labeled separately from AI-generated feedback. PDF resumes containing only scanned images may not extract text.

## Requirements

- Node.js 22
- npm
- Supabase project with email/password Auth enabled
- OpenAI API key for AI interviewer features
- Optional Gemini API key for the AI Career Coach (Gemini is preferred when configured; OpenAI is the fallback)

## Local setup

1. Run `npm ci`.
2. Copy `.env.example` to `.env.local` and fill in the relevant values.
3. Run the SQL in `supabase/schema.sql` in your Supabase SQL Editor. It creates the interview-history table and user-scoped row-level-security policies.
4. Run `npm run dev` for the Vite frontend. The `/api/*` endpoints are serverless functions intended for Vercel; to exercise the full interview flow locally, use a compatible Vercel development environment that serves those functions.
5. Never expose `OPENAI_API_KEY` or `GEMINI_API_KEY` with a `VITE_` prefix or commit real secrets.

## Environment configuration

See `.env.example`. The frontend needs `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. The serverless API needs `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`, plus `OPENAI_API_KEY` for the AI interviewer. The career coach can use `GEMINI_API_KEY` or `OPENAI_API_KEY`. Set these on your Vercel deployment as appropriate.

Before deploying, verify that configured model IDs are valid for your provider/account and that both Supabase and AI API requests succeed in your deployment region.

### Supabase email redirect configuration

Production signup-confirmation and password-recovery emails are sent back to `https://ai-mock-hr.vercel.app`, even when the app is opened from a Vercel preview deployment. Local development uses the local origin. You can override the destination with the client-side `VITE_AUTH_REDIRECT_URL` variable when deploying under a different canonical domain.

In the Supabase Dashboard, open **Authentication → URL Configuration** and set the **Site URL** to `https://ai-mock-hr.vercel.app`. Add `https://ai-mock-hr.vercel.app/**` to the allowed **Redirect URLs**. Keep localhost entries only for local development. Supabase must allow the redirect URL; application code cannot change this dashboard allowlist.

### AI Career Coach provider

The career coach uses `GEMINI_API_KEY` when it is configured and otherwise uses `OPENAI_API_KEY`. The current default Gemini model is `gemini-3.8-flash`; override it with `GEMINI_MODEL` when needed. If Gemini rejects its key and an OpenAI key is configured, the coach retries with OpenAI. Provider keys must remain server-side and must never use a `VITE_` prefix.

## Checks

- `npm run lint` — lint source
- `npm test` — core regression tests (Node built-in test runner)
- `npm run build` — production frontend build
- `npm run preview` — preview built frontend

The GitHub Actions CI workflow runs lint, tests, and build on pushes and pull requests to `main`. These checks are not a substitute for browser-level end-to-end tests and production smoke tests.

## Deployment checklist

- [ ] Configure frontend and server environment variables in Vercel
- [ ] Apply `supabase/schema.sql` and verify each user can read only their own records
- [ ] Confirm signup, email confirmation (if enabled), login, reset, and logout
- [ ] Run HR, technical, and mixed interview flows from start to results
- [ ] Confirm MCQ answers, evaluation, and persisted interview history
- [ ] Confirm recovery when AI services are down or rate-limited
- [ ] Test text-based and scanned PDF behavior, invalid uploads, and mobile layouts
- [ ] Confirm career coach is available with a valid configured AI provider (Gemini first when configured, with OpenAI fallback)
- [ ] Verify CI is green and run real-browser checks on the deployed URL

## Main structure

- `src/` — React UI, interview room, results, auth, history, and resume parsing
- `api/` — serverless authentication, question generation, assessment, and AI career agent
- `supabase/schema.sql` — interview history schema and row-level security
- `tests/` — regression tests
- `.github/workflows/ci.yml` — CI validation
