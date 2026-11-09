# Fix the AI MockHR interview-history warning

The warning **"Supabase interviews table is missing"** indicates that the frontend could not save an interview to the Supabase project's `public.interviews` table. This may be a missing table or a stale PostgREST schema cache.

## Required deployment steps

1. In Vercel's AI MockHR deployment, identify the project reference in `VITE_SUPABASE_URL` / `SUPABASE_URL`. Make sure both URLs refer to the **same Supabase project**. Never paste secret keys into tickets or screenshots.
2. Open **that exact Supabase project** in the Supabase Dashboard, then open **SQL Editor**.
3. Execute the complete contents of [`supabase/schema.sql`](../supabase/schema.sql). It creates the interviews table, grants the authenticated role access, and enables user-owned RLS policies.
4. If the table exists but the Data API still reports `PGRST205`, execute `NOTIFY pgrst, 'reload schema';`, then retry after the schema cache refresh.
5. Confirm that the table exists and its RLS is enabled:

```sql
select to_regclass('public.interviews') as table_name;
select relrowsecurity
from pg_class where oid = 'public.interviews'::regclass;
```

6. Sign into the deployed application, complete an interview, reload, and open **Profile → View quizzes & answer reviews**. Test that account B cannot access account A's records.

**Limitations:** If an earlier interview was saved only as a local score summary when the table was missing, its detailed answers cannot be reconstructed. New interviews saved after applying the schema should contain the MCQ selections, answer choices, feedback and scores.

## AI interviewer fallback warning

The interviewer uses `/api/interview` to ask OpenAI for a question. A local question is used only when the API fails or times out. The server now allows 27 seconds for question generation and returns actionable safe errors for invalid credentials, unavailable model IDs and rate limits.

Check your Vercel **server-side** environment variables: `OPENAI_API_KEY` and optional `OPENAI_MODEL` (default `gpt-6-luna`). The model must be enabled for the API account. Redeploy after changing environment variables.

If the warning persists, inspect Vercel function logs for the `/api/interview` response and upstream status; the screenshot alone cannot distinguish bad keys, insufficient quota, rate limiting, provider failure or a timeout. Keep the API key server-side and do not publish it.
