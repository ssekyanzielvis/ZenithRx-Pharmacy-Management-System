# Deployment status: blocked pending staging verification

The repository-root and `patient/vercel.json` catch-all rewrites do not establish an Express API deployment. They can return HTML for API calls. Do not deploy those configurations as a functioning full-stack system.

For separate static Vercel hosting, set the build-time browser variable `VITE_API_BASE` to the approved HTTPS origin running the Express API, without a trailing slash. Configure that API's `APP_URL` to the exact patient frontend origin so browser requests pass the server's origin check. Rebuild and redeploy after changing `VITE_API_BASE`; verify `POST /api/auth/patient/register` returns JSON rather than the SPA HTML fallback. Never put service-role keys or other server secrets in `VITE_*` variables.
Use the [operations runbook](operations/RUNBOOK.md) and [release-readiness report](operations/RELEASE_READINESS.md). The [review-only Vercel template](operations/vercel.staging.template.json) places an explicit external API rewrite before SPA routes. Replace the invalid placeholder only with an approved isolated staging origin; it is not an active deployment configuration.

Preferred initial staging topology: one long-lived Node service running the root build, serving both the pharmacy and patient entry points and same-origin API. Optional Vercel static hosting requires a separately provisioned Express origin and verified forwarding of methods, bodies, Authorization and provider signatures. Keep API responses uncached.

The validated patient build command is run from the repository root: `npm run build:patient` -> `dist-patient`. The older `patient/` project has a distinct resolver/entry path and deployment configuration; it is not the Phase 8 validated deployment artifact.

Official references: [Vercel external rewrites](https://vercel.com/docs/routing/rewrites). Hosted routing, origin restrictions and health probes still require staging evidence.
