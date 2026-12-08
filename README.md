# Propsure website starter

A responsive, editorial-style property-care landing page for the Propsure venture. The hero uses a locally drawn, geometric canvas illustration with subtle idle motion; no cursor tracking, stock imagery, fake metrics, reviews, or emoji icons are used.

## What's included

- Responsive landing page with above-the-fold CTA, services, process, illustrative plans, FAQs, enquiry form, and sticky mobile CTA.
- Custom 404 and thank-you pages.
- Privacy policy and terms drafts that explicitly flag missing real operator details.
- Per-page title and meta description, Open Graph SVG, favicon SVG, `robots.txt`, and `sitemap.xml`.
- PostgreSQL schema and Express API for enquiry submissions, with parameterized SQL, validation, rate limiting, security headers, and health endpoint.
- Loading, field-validation, and API error states.

## Run locally

Requirements: Node.js 20+. PostgreSQL is optional for a local demonstration.

1. Run `npm install`.
2. Run `npm run dev`.
3. Open `http://localhost:3000` and submit the property enquiry form.
4. Without `DATABASE_URL`, enquiries are saved persistently to `data/demo-leads.json` and the thank-you page displays a unique request reference. Keep this demo file private because it contains personal contact details.
5. For a deployed/production setup, configure PostgreSQL using `.env.example`, apply `db/schema.sql`, and set `DATABASE_URL`. `GET /api/health` shows whether the app is in demo mode or connected to the database.

The local demo mode is designed for an interviewer presentation; it is not a replacement for a properly secured production database, access controls, retention policy, and backups.

## Before public launch: blocking checklist

- [ ] Register/connect the actual custom domain and configure HTTPS.
- [ ] Replace `YOUR-DOMAIN.example` in `public/robots.txt`, `public/sitemap.xml`, and Open Graph URL metadata.
- [ ] Add real operator/legal entity name, monitored email and real business/contact address to the website and policies. These were not invented because none was provided.
- [ ] Have Privacy Policy and Terms reviewed for the actual service, jurisdiction, data retention and third-party vendors.
- [ ] Configure production PostgreSQL, backups, secrets, least-privilege access, retention/deletion process, and monitoring.
- [ ] If analytics is added, choose a provider, add its real script/ID and update consent/policy before enabling non-essential tracking. Analytics is deliberately not installed/configured in this starter.
- [ ] Confirm final prices, service coverage, visit frequency, emergency handling and contractor liability. Current plan prices are labelled illustrative.
- [ ] Verify favicon and Open Graph previews on the live domain; export PNG favicon sizes if a platform requires them.
- [ ] Run accessibility, security, mobile, form and cross-browser tests; configure deployment-level 404 handling.
- [ ] Confirm the hosting/platform does not inject a “Made with AI” badge. This source does not add one, but hosted platform branding must be checked separately.

## External services note

This workspace cannot log into or publish a project through Watermelon.ai or Manus, connect a domain, or provision live hosting. The source is prepared to be imported into a builder or deployed to a Node.js/PostgreSQL host, but this ZIP is not itself a public live website. Do not claim the service is launched until the checklist above is complete.


## Inspection demo footage (college prototype)
The homepage uses three inline HTML5 MP4 players (not YouTube embeds). These example clips are served from the Pexels video CDN and require an internet connection. They are illustrative stock footage, not real Propsure customer visits. Review the Pexels license and the individual clip page before public/commercial deployment.

Clip sources:
- Routine inspection — RDNE Stock project: https://www.pexels.com/video/a-man-inspecting-the-property-8293314/
- Plumbing repair — Alejandro Torres: https://www.pexels.com/video/close-up-of-plumber-repairing-faucet-9890448/
- Home cleaning — Tima Miroshnichenko: https://www.pexels.com/video/people-cleaning-a-house-6195513/

To make these fully self-hosted, download the original MP4s from the clip pages and place them in `public/videos/`, then change each `<source src>` to `/videos/<filename>.mp4`. This execution environment could not fetch the MP4 binaries directly, so the current players stream the original MP4 files from Pexels instead of bundling copies.
# PropSureV14
