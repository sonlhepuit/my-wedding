# Wedding API Implementation Plan

Goal: deploy a same-origin Vercel guest manager backed by MongoDB, preserving GitHub invitation links and UUIDs.
Architecture: Vercel serves the existing cover and compact manager with cloud-specific auth/storage adapters. MongoDB stores a versioned guest document and login attempt counters. Signed HttpOnly cookies authenticate private endpoints. Public invitation endpoints render only one recipient and social metadata.
Tech stack: Node.js 24, MongoDB Node driver, existing static HTML/CSS/JS.

- [ ] Test server session, authorization, origin checks, rate limiting, revision conflicts and escaped previews.
- [ ] Implement API, cached Mongo connection, one-time seed with fixed IDs, revision compare-and-swap.
- [ ] Build Vercel files without changing the GitHub Pages deployment; replace auth/storage only in Vercel output.
- [ ] Verify admin UI, persistence error handling and production build; document required environment variables.
- [ ] Push code. User configures secrets on Vercel and deploys; verify actual database connectivity after deployment.

GitHub keeps existing static invitations and temporary manager unchanged. Vercel manager uses cloud storage only, with explicit JSON import for browser drafts. No localStorage draft silently overwrites MongoDB. No secrets committed. API requires ADMIN_PASSWORD and SESSION_SECRET in addition to MONGODB_URI.
