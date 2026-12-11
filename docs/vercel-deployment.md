# Vercel deployment

The repository root Vercel project can serve the Vite pharmacy and patient frontends and the Express API. `api/[...path].ts` exports the Express app as a Vercel Function for `/api/*`; Vercel's filesystem routing resolves that function before the final SPA rewrite in `vercel.json`.

## Project configuration

- Connect the GitHub repository to the existing Vercel project.
- Set the project root to the repository root.
- Use the Vite framework preset and the default install/build/output settings. The root Vite build emits `dist` with both frontend entry points.
- Add the server-only environment variables below in Vercel Project Settings. Never use a `VITE_` prefix for secrets.
- Redeploy after changing environment variables or code.

## Required environment variables

Set these for Production and Preview only where the corresponding isolated database is configured:

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Set to `production`. |
| `APP_URL` | Exact HTTPS origin of the browser app, such as `https://zenith-rx-pharmacy-management-syste.vercel.app`; no path or trailing slash. |
| `AUTH_SECRET` | New random secret of at least 32 characters. Keep it private and stable across deployments. |
| `SUPABASE_URL` | Supabase project URL used by the API. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key. |
| `VITE_SUPABASE_URL` | Public Supabase URL embedded in the frontend build. |
| `VITE_SUPABASE_ANON_KEY` | Public anon key embedded in the frontend build. |

`GEMINI_API_KEY`, R2 credentials, SMTP credentials, and payment secrets are only needed for their corresponding API features. Store them as server-side Vercel environment variables; never bundle them into the browser.

## Patient registration

The patient frontend and API share the Vercel origin, so leave `VITE_API_BASE` empty. Registration uses the server-side Supabase credentials and the `patient_accounts` table and `zenithrx_patient_identity` function from migration `050_patient_portal_boundaries.sql`. Confirm that the migration and its prerequisite migrations have been applied to the configured Supabase project.

After deployment, verify `GET /api/health` returns JSON and `GET /api/ready` returns `200` JSON. Then use a synthetic test account to verify registration in the deployment environment. Do not use real patient data for deployment checks.

## Limitations and release status

Vercel runs the Express app as a serverless function, not a persistent Node process. Patient identity records are stored in Supabase, but process memory is not shared across invocations and the local filesystem is not durable. Review any feature that relies on in-memory state or local files before using it on Vercel.

The repository release-readiness report still blocks production pending isolated staging configuration, hosted validation, recovery evidence, and owner approval. A successful Vercel build alone is not production readiness.
