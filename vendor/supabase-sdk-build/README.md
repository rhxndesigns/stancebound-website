# STANCEBOUND browser SDK

Self-hosted browser ESM reproduces the existing CDN SDK version 2.121.0.
- Live jsDelivr @supabase/supabase-js@2/+esm returned x-jsd-version: 2.121.0 and its module header identifies that version. esm.sh @2 independently returned x-esm-path: /@supabase/supabase-js@2.121.0/es2022/supabase-js.mjs.
- Official npm registry packages; exact dependencies and integrity hashes in package-lock.json.
- Build in an isolated directory using Node 22+ (built with Node 24.24.0), npm ci --registry=https://registry.npmjs.org, npm run build, npm test. Copy dist/supabase-browser-2.121.0.mjs to /vendor/.
- Browser-target esbuild 0.28.2, ESM export createClient, no external imports. The smoke test uses fixture.invalid and mocked fetch only. It never connects to STANCEBOUND or payments.
- The app retains its existing auth, RLS, keys and SDK usage. Stripe.js remains separately loaded from Stripe.
- Package MIT and included transitive license texts in THIRD-PARTY-LICENSES.txt; tslib is 0BSD.
