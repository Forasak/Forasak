# Forasak — Complete responsive prototype v2

A redesigned, unified Vite front-end prototype based on the original 12 Stitch exports and Forasak SRS v0.8. It retains the original bridge/community illustrations and official brand palette, and replaces the duplicated desktop/mobile pages with shared responsive layouts. The supplied official logo is preserved byte-for-byte in `public/media/logo.webp`.

## التشغيل

افتح المجلد في Terminal، ثم:

```bash
npm install
npm run dev
```

افتح `http://localhost:5173`. إذا لم يكن الإنترنت متاحًا لتنزيل Vite، يمكنك تجربة نفس المشروع دون تنزيل أي مكتبات (Node.js فقط):

```bash
npm run demo
```

لا تشغّل الأمرين في الوقت نفسه؛ كلاهما يستخدم المنفذ 5173. لإيقاف الخادم: Ctrl+C.

## Review links

- Home: `http://localhost:5173/`
- English: `http://localhost:5173/?page=home&lang=en`
- Screen index: `http://localhost:5173/?page=preview`
- Admin: `http://localhost:5173/?page=admin-login`
- Demo credentials (pre-filled): `demo@forasak.test` / `ForasakDemo`

The prototype screen index (also available in the footer) links to all public templates, detail samples and admin modules, and exposes controls for reviewing the subscription popup, feedback widget, cookie banner and resetting local data.

## Features

- Shared responsive Arabic RTL and English LTR layouts. Manrope is the English font, Cairo and Almarai are the Arabic fonts; system fallbacks are provided. Fonts are requested from Google Fonts when available, not bundled.
- Homepage, About, team directory, three illustrative member profiles, educational library, five resource-detail variations, PDF guide (two local sample PDFs), news listing/detail/archive, stories/project detail, support, contact, privacy, 404 and prototype index.
- Content type filters, language switching on the current route, mobile navigation, resource links and missing-resource state, sharing/copy link and downloadable demo share cards.
- Contact/support form simulation, mailing consent and optional demographics, popup on scroll or desktop exit intent, 7-day dismiss, feedback widget, cookie preference demo, opt-out/delete requests.
- Local demo admin login, 12 modules, bilingual create/edit, preview, draft/published separation, publish/unpublish/archive, local rating and survey data, CSV export, media validation/preview and editable page/support copy.

## Project structure

- `index.html` — shared Vite entry point.
- `src/app.js` — routing, views, simulated interactions and local data management.
- `src/data.js` — illustrative bilingual content.
- `src/style.css` — responsive design system and interactions.
- `public/media/` — supplied official logo, optimized Stitch illustrations, local sample guides.
- `scripts/demo.mjs` — dependency-free preview server; not for production use.
- `docs/STITCH_DESIGN_SYSTEM.md` — original Stitch design reference.
- `docs/SRS_COVERAGE.md` — requirements coverage and limitations.
- `docs/QA.md` — actual verification evidence.

## Important limitations

This is a UI/UX prototype, not an implemented ASP.NET Core application. Do not enter actual personal information, credentials or financial data. Browser storage simulates records and login, and provides no real security. No real email is sent, no analytics script is loaded, no live publishing, payment, hosting, or database is connected. File upload is a local validation/preview interaction, not persistent server storage. PNG share cards are browser-generated previews; real Open Graph metadata and crawler-accessible images require server implementation. Resource links, names, dates, events and stories are explicitly illustrative until supplied or approved; actual personal portraits and bank/wallet details are missing. Graphic covers and initials-based portraits replace unavailable remote images without inventing people's identities. The five categories are fixed in this prototype. The SRS and final visual design still require joint approval. Real accessibility, performance and compatibility testing must take place on the production application.

`npm install` and Vite build were not executed successfully in the restricted authoring environment because Vite was not cached and the npm registry was unavailable. The dependency-free server was verified to return HTTP 200, and representative layouts and interactions were checked via Chromium inline rendering as described in QA.md. The prototype is not a guarantee of zero bugs.
