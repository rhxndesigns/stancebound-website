# STANCEBOUND website

Public website for STANCEBOUND mobile detailing and automotive photography.

## Release checks

Run `python3 scripts/check_release.py` with Python 3.10+ and Node.js installed before any publication. This checks the commercial routes, locally referenced assets, active scripts and structured data without making any network calls. GitHub Actions runs the same check for pushes and pull requests.

Current maintained front-end features are referenced by the live HTML: `assembly-motion-v14.js` (home), `assembly-motion-service-v14.js` (service pages), `glass-public-v1.css`, `glass-sidebar-v1.css`, `hero-cockpit-v1.css`, `public-audit-polish-v3.css`, `guide-v10.js`, `reflection-v4.js`, `calendar-reliability-v1.js` and `booking-security-v1.js`. Old filenames remain for cached clients and rollback, and should not be edited as if they were current.

Before changing a booking, admin, payment or AI integration, verify the corresponding backend version in a private staging environment with synthetic data and payment-provider test mode. Do not put credentials, personal records or private backend exports in this repository. Check both desktop and mobile, keyboard navigation, reduced motion, slow network and error recovery. Confirm the deployed asset versions after publication. Roll back only the affected release using a tested previous revision; preserve customer and payment records.

The browser database SDK is self-hosted and pinned. Its build recipe and licence notices are in `vendor/supabase-sdk-build/`.
