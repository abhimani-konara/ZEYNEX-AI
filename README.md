# ZEYNEX AI • Website v9

This Next.js App Router project uses React, TypeScript, local fonts, Canvas and browser animations. It builds a static website. Home fits the viewport and plays one looping background film with opt-in music. Use the top navigation to visit the other pages. Visitors can explore a specific industry, check the workflow and start a related enquiry.

## Run on Windows in VS Code

1. Extract the entire ZIP. Open the folder containing this README and the main package.json in VS Code.
2. Use Node.js 22 or 24 with npm. Choose Terminal → New Terminal and run these commands.

```powershell
npm ci
npm run dev
```

3. Open http://localhost:3000 or the local address printed by Next.js. Press Ctrl+C in the terminal to stop.

## Build for a web host

```powershell
npm run build
npm start
```

The build writes the site to `out/`. The second command previews it locally with the serve package. On first use npm may ask to install serve. Deploy the contents of `out/` at the root of your domain. Serve it over HTTP or HTTPS so that all assets resolve correctly.


## Review the experience

1. Pause the background film on Home or play the existing showreel. Every in-site link from Home to another page plays a short, skippable arrival sequence. It combines the existing orbit, reception and wireframe films, edited to 5.73 seconds and played at 1.25×. The pavilion can be played from Projects. No new paid generation was used.
2. The Previous and Next controls follow the navigation order, with a short CSS ring animation. History navigation, direct page loads and assistant links outside Home bypass the effect. Return to Home and choose another destination to replay the intro, even after skipping it. Reduced motion, Pause motion, data saving and slow-loading video have bypasses.
3. Choose Ask Nexus, try “I run a hotel”, then “How does it work?” and “Prepare enquiry”. Review the service, sector and editable text before sending. Replies type progressively. Show full reply displays the text immediately. Reset clears the chat. The existing email client workflow is preserved. No lead database, outbound mail server or automatic scheduling is enabled.
4. Open Technology to try the five-stage diagram. The service details live at /services/ai-solutions/, /services/automation/ and /services/software/. The main routes are /, /services/, /technology/, /industries/, /approach/, /projects/, /about/, /team/, /privacy/ and /contact/.

## Nexus enquiry assistant

- app/agent.tsx keeps ten turns in memory, with a 360-character input cap and a local limit of 15 requests per 30 seconds. It carries only an editable service and industry template into Contact via tab storage. It never dispatches email.
- app/advisor.ts classifies short requests using TF–IDF nearest-neighbour matching against labelled samples. Approved response material comes from app/data.ts and ZEYNEX AI Company Profile V1.0, pages 2–11. The three documented services and five industries take precedence over the provisional lists in the creative brief.
- app/local-model.ts optionally routes ambiguous questions with an already available browser LanguageModel API. Only known labels can select answers. The model cannot generate public claims, links or actions. There is no model download request or remote provider. Browsers without that API show the local search guide. No environment variables, API key or subscription are required.
- Run node scripts/test-guide.mjs for retrieval and model adapter tests. The real model was unavailable in the preview browser, so AI responses were simulated in the adapter tests only. The guide, form handoff and intro were exercised in a desktop browser. Mobile layouts and other browsers need a final device pass. No measured Lighthouse scores or WCAG conformance claim.

## Edit the site

- `app/routes.ts`, `app/page.tsx`, `app/[section]/page.tsx` and `app/screen.tsx` define the routes and resolve local assets. Edit the navigation bar in `app/site-header.tsx`.
- `app/navigation.tsx` controls the repeatable Home introduction, speed, skip controls, timeout and motion preferences. It plays the silent H.264 files in `public/transitions/`. There is no external generation service or API key in the website.
- `app/data.ts` holds the services, founders, five industry examples and five delivery steps. `app/home.tsx` holds the page content, video transcripts, email draft and contact information.
- `app/process-graphic.tsx` pairs the five steps with a hotel booking example. Keep both step lists in the same order.
- `app/journey.tsx` controls Home and its video playback. `app/atlas.tsx` controls the gallery and its direct links. `app/glass.tsx`, `app/world.tsx` and `app/kinetics.ts` handle the service panels and background effects.
- `app/globals.css`, `app/cinema.css` and `app/pages.css` control responsive layouts and motion. Set the canonical URL in `app/layout.tsx` once a public domain is chosen.
- Keep the approved logo files in `public/brand.svg` and `public/symbol.svg`. The user-provided portraits are `public/team/abhimani.webp` and `public/team/anuhas.webp`. Rebuild after changes.

## Film source

The ZIP contains the finished MP4s, the Google Flow prompts in `docs/ZEYNEX-AI-Flow-Prompts.txt` and four reference images in `docs/frames/`. The web app is ready to run with the supplied files. Orbit, reception and pavilion came from Google Flow. The logo composite and water-to-wireframe scene use the exact SVG and a local renderer. The pavilion travels through a shorter arc than the 180° prompt. All buildings and the skyline are creative visualisations.

To re-render the reception logo and grid from the original walkthrough, install FFmpeg with libx264 and run the following from the extracted project root. Back up any hand-edited videos before rendering.

```bash
cd film-source
npm ci
node transitions.cjs
```

This overwrites `public/transitions/reception.mp4` and `public/transitions/grid.mp4`. After changing the walkthrough, review the logo placement and timing. From the same folder, the optional Bash command `bash render.sh` regenerates the three earlier scene loops and `public/media/growth.mp4` at 1440 × 810, 24 fps. Keep the included font licences with the production files.

## Before a public launch

Confirm the contact email (zeynexai@gmail.com), the supplied phone number (+65 8709 4246), founder roles and brand assets. The form prepares a local email draft. Visitors send it from their own email client. There is no form database or automatic email delivery. Review the privacy text if that changes. The example workflows make no claims about clients or completed contracts.

## V7 design and checks

The portraits on Team use the original files in circular crops, 96 px across on desktop and 76 px up to 980 px. The route controls live in app/world-links.tsx. See app/passage.css for responsive sizes and animation timing. Reduced motion or Pause motion bypasses both the portal and typing effects. The visitor can type the next question while reading a reply.

Desktop preview checks included the Team layout, a typed hotel enquiry, Show full reply and the Next link to Contact. Mobile sizing uses CSS media queries and still needs device review.

## V9 Home film

The hero uses one 18-second scored H.264 loop in public/media/nexus-orbit.mp4. Its Earth poster is retained for slow connections, reduced motion and first paint. The original Earth and Colombo artwork, the previously approved Google Flow orbit footage and animated signal arcs form this edit. The shop remains only in earlier assets and the separate business showreel. The Home departure film remains unchanged.

To render the loop again, install FFmpeg and the film-source packages as above. Run `bash orbit.sh` in film-source. Rebuild the website after changing the MP4.

## Audio edition

Use Sound off to enable the original instrumental loop on desktop or the speaker icon on mobile. The background pauses during a showreel. The three project films include supplied English narration, logo music and English WebVTT captions. The arrival transition follows the Home sound toggle.


## Backend v1
Runtime: Vinext / Cloudflare Workers; D1 binding DB (migration in drizzle/). Public POST /api/enquiries/; owner-only GET/PATCH /api/admin/leads/. Staff dashboard: /admin/. Sign-in uses platform-provided identity; only the authorized owner may manage leads. Use npm run db:generate when updating the schema. No automatic email delivery is configured.

## Phase 2 — client workspace
Client registration uses a signed-in visitor's verified identity. Each client must create a profile at /portal/ before staff can assign a project at /admin/projects/. Projects and client-visible updates are associated with the stable account ID, not an editable email; the portal API filters all records by that identity. Staff routes use the existing owner allowlist. Project assignment and updates are atomic D1 batches. Email drafts are available; automatic email delivery and a hosted generative model require separately configured services.
