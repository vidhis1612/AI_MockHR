# AI MockHR

**Practice interviews. Get actionable feedback. Build confidence.**

AI MockHR is an AI-powered interview practice platform that helps candidates prepare for HR and technical interviews through structured mock sessions, resume-aware questions, answer evaluation, interview history, and career coaching.

<p align="center">
  <a href="https://ai-mock-hr.vercel.app/"><strong>Launch Live Demo →</strong></a>
</p>

<p align="center">
  <em>Deployed MVP · React + Vite · Supabase · Serverless AI APIs</em>
</p>

---

## Overview

Preparing for an interview takes more than reading common questions. Candidates need a place to practise answering, understand where they can improve, and track their progress.

AI MockHR brings those steps into one application. A candidate can configure an interview, optionally provide a PDF resume for context, answer a mix of question types, and review structured feedback after the session.

## Key features

- **Configurable mock interviews** — practise for a selected role, interview type, experience level, and difficulty.
- **Resume-aware preparation** — extract text from supported PDFs (up to 5 MB) and use it as additional interview context.
- **Mixed question formats** — each session includes four multiple-choice questions and six open-ended questions.
- **Answer evaluation** — receive AI-assisted feedback, with a clearly identified local fallback when the primary evaluator is unavailable.
- **Interview results and history** — review previous sessions, performance summaries, and progress statistics.
- **AI Career Coach** — get career guidance through Gemini when configured, with OpenAI as a fallback.
- **Account management** — email/password registration, sign-in, password recovery, and password updates using Supabase Auth.
- **Comfortable interface** — switch between light and dark themes.

> **Responsible use:** Feedback is intended for learning and interview practice. It is not an objective measure of employability, a hiring decision, or a guarantee of interview performance. Resume text extraction supports text-based PDFs; scanned image-only documents may not produce usable text.

## Product flow

1. **Set up a session** — choose a role, interview type, experience level, and difficulty.
2. **Add context** — optionally upload a supported PDF resume.
3. **Practise** — respond to multiple-choice and open-ended questions.
4. **Review feedback** — inspect the evaluation and session results.
5. **Keep improving** — revisit interview history, progress statistics, and career-coaching guidance.

## Technology

| Area | Tools |
|---|---|
| Frontend | React 19, Vite 8, JavaScript |
| UI and motion | CSS, Motion |
| Authentication and data | Supabase Auth, Supabase database, Row Level Security |
| Backend | Vercel serverless API routes |
| AI services | OpenAI API, Google Gemini API |
| Quality checks | oxlint, Node.js test runner, GitHub Actions |

## Architecture at a glance

```text
Candidate
   |
   v
React + Vite application
   |                 |
   v                 v
Supabase Auth     Vercel API routes
   |                 |
   v                 +---- OpenAI (interview generation / evaluation)
Supabase database   +---- Gemini / OpenAI (career coach)
   ^
   |
Interview history and user-scoped data
```

The frontend handles the user experience, Supabase manages authentication and interview-history data, and server-side API routes call the configured AI providers. Provider secrets belong on the server and must never be exposed through `VITE_*` variables.

## Run locally

### Prerequisites

- Node.js 22 or later
- npm
- A Supabase project with email/password authentication enabled
- An OpenAI API key for the AI interviewer
- Optional Gemini API key for the AI Career Coach

### Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/vidhis1612/AI_MockHR.git
   cd AI_MockHR
   npm ci
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env.local
   ```

   Add your own project credentials and API keys. Never commit `.env.local` or real secrets.

3. In the Supabase SQL Editor, run:

   ```text
   supabase/schema.sql
   ```

   This sets up the interview-history table and user-scoped Row Level Security policies.

4. Start the frontend:

   ```bash
   npm run dev
   ```

   This starts the Vite frontend. The `/api/*` endpoints are Vercel serverless functions; to exercise the complete frontend-and-API flow locally, run the project with the Vercel CLI using `npx vercel dev`.

## Environment variables

Configure these in `.env.local` for local development and in the Vercel project settings for deployment.

| Variable | Used for | Required |
|---|---|---|
| `VITE_SUPABASE_URL` | Supabase client URL | Yes |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser-side Supabase client | Yes |
| `SUPABASE_URL` | Server-side Supabase URL | Yes |
| `SUPABASE_PUBLISHABLE_KEY` | Server-side Supabase access | Yes |
| `OPENAI_API_KEY` | AI interview generation and evaluation | Yes for AI interviewer |
| `GEMINI_API_KEY` | Preferred AI Career Coach provider | Optional |
| `GEMINI_MODEL` | Gemini model override | Optional |
| `OPENAI_MODEL` | OpenAI model override | Optional |
| `VITE_AUTH_REDIRECT_URL` | Canonical auth email redirect override | Optional |

See [`.env.example`](.env.example) for the supported variable names and example formats. Keep AI provider keys server-side; never prefix them with `VITE_`.

### Supabase email redirects

For the production domain, configure **Authentication → URL Configuration** in Supabase:

- **Site URL:** `https://ai-mock-hr.vercel.app`
- **Allowed Redirect URL:** `https://ai-mock-hr.vercel.app/**`

Supabase must allow the destination URL for confirmation and recovery links. Local development can use the local origin.

## Quality checks

Run the project checks before opening a pull request:

```bash
npm run lint
npm test
npm run build
```

GitHub Actions runs linting, tests, and a production build for pushes and pull requests targeting `main`.

## Deployment and validation

- **Live application:** [ai-mock-hr.vercel.app](https://ai-mock-hr.vercel.app/)
- **Hosting:** Vercel
- **Database and authentication:** Supabase

The deployed release has been smoke-tested for homepage rendering, in-app navigation panels, authentication screens, theme switching, and responsive layouts. CI lint, test, and build checks passed for the release commit.

**Validation still in progress:** a complete real-user signup/email-confirmation/login cycle and a signed-in end-to-end AI interview through evaluation and persisted history should be verified before treating every workflow as production-ready.

## Repository structure

| Path | Purpose |
|---|---|
| `src/` | React UI, interview experience, results, authentication, history, and resume parsing |
| `api/` | Serverless authentication, interview, evaluation, and career-agent endpoints |
| `supabase/schema.sql` | Interview-history schema and Row Level Security policies |
| `tests/` | Automated regression tests |
| `.github/workflows/` | GitHub Actions quality checks |

## Roadmap

- [ ] Complete full end-to-end validation of signup, email confirmation, login, and recovery
- [ ] Validate a complete signed-in interview, evaluation, and history-persistence journey
- [ ] Expand automated browser coverage for critical candidate workflows
- [ ] Continue refining interview feedback and candidate progress insights

---

Built as a hands-on project exploring practical AI integration, full-stack web development, authentication, serverless APIs, and user-focused product design.

**Try the live demo:** https://ai-mock-hr.vercel.app/
