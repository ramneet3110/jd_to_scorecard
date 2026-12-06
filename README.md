# JD-to-Scorecard Reviewer

Internal hiring tool: turn a job description into an approved scorecard, then upload resumes
(single, multi-select, or a `.zip` for bulk) to get an AI-explained relevancy score against it.

## Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Framneet3110%2Fjd_to_scorecard&env=SUPABASE_URL,SUPABASE_SERVICE_ROLE_KEY,GEMINI_API_KEY&envDescription=Values%20needed%20to%20run%20the%20app%20%E2%80%94%20see%20the%20repo%27s%20README%20for%20where%20to%20get%20them&project-name=jd-scorecard-reviewer&repository-name=jd-scorecard-reviewer)

Click the button, then paste in these 3 values when Vercel's import screen asks for them:

| Variable | Where to get it |
|---|---|
| `SUPABASE_URL` | Supabase project → Settings → API → Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase project → Settings → API → service_role / secret key |
| `GEMINI_API_KEY` | Google AI Studio → Get API key (aistudio.google.com/apikey) |

Optional: `AI_MODEL` to override the default model (`gemini-flash-latest`). If you'd rather route
through OpenRouter instead of calling Gemini directly, set `OPENROUTER_API_KEY` instead of
`GEMINI_API_KEY` — the app prefers `GEMINI_API_KEY` when both are present.

No other setup is needed — the database schema is already created on the Supabase project this
app was built against, and there is no login/auth, by design.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the 3 values above
npm run dev
```
