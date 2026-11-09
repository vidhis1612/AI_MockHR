# AI MockHR — Authentication and release verification

This checklist complements the automated `npm test`, `npm run lint`, and `npm run build` checks. **Never use real passwords or access tokens in issue comments, logs, or screenshots.**

## Automated checks

From a clean checkout with Node.js 22:

```sh
npm ci
npm run lint
npm test
npm run build
```

`tests/auth-security.test.js` uses fake credentials and mocked HTTP responses; it does not contact a real Supabase project or AI provider. It covers the serverless auth fallback, invalid credentials, password reset forwarding, invalid API tokens, and rejected Supabase URLs.

## Manual browser acceptance tests (staging environment)

Use two test accounts (A and B) and a correctly configured **staging** Supabase project:

- [ ] Register account A and verify confirmation email (when enabled).
- [ ] Log in as account A, reload, and confirm the session persists.
- [ ] Log out and confirm protected interview features require signing in again.
- [ ] Enter a wrong password and confirm a usable error without sensitive data in the console.
- [ ] Request password recovery, use the emailed link, update the password, and log in with the new password.
- [ ] Complete HR, technical, and mixed interview flows through results.
- [ ] Confirm AI failures present labeled fallback results (not falsely labeled AI feedback).
- [ ] Save an interview as A, then log in as B: B must not be able to read or modify A's interview records.
- [ ] Check mobile layouts and loading/error states.
- [ ] Turn on dark mode on the homepage, then visit interview setup, MCQ questions, written questions, results, and saved answer review; confirm backgrounds, cards, input fields, answer selections, score labels, and warnings remain readable.
- [ ] Use the theme switch on an interview question, verify current answer and question number are preserved, then refresh the site and confirm the selected theme persists.
- [ ] Return to light mode on a later screen and repeat the full flow on a narrow mobile viewport.
- [ ] Test sign-in, sign-up and password recovery screens in both themes.
- [ ] In browser network developer tools, verify AI provider secret keys are **never** sent to the browser.
- [ ] Verify `/api/interview`, `/api/agent`, and `/api/local-evaluate` deny missing/expired access tokens.
- [ ] Verify rate limiting for repeated auth attempts through Supabase and any deployed fallback route.

## Production release gates

- [ ] Confirm Vercel variables match the current Supabase project; do not expose AI keys with `VITE_`.
- [ ] Apply and verify `supabase/schema.sql` (RLS enabled and ownership policies active).
- [ ] Configure and verify Supabase authentication redirect URL allowlists.
- [ ] Check GitHub Actions results for lint, tests, and build.
- [ ] Verify the live deployed URL in a real browser; unit tests alone are insufficient.
- [ ] Review CSP/XSS defenses, request logging, and server-side rate-limiting strategy before accepting production traffic.

Record each manual check with date, environment, and pass/fail result. Do not mark a check passed merely because a corresponding code path exists.
