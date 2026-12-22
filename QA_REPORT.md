# Portfolio website QA

**Disposition.** The static portfolio passed the local production-build checks. The release owner can review the staged site, the CV and the walkthrough before deploying. Physical-device and deployed-origin acceptance remain open.

[Desktop hero](asset-sources/site-qa/home-1440.jpg) · [Phone hero](asset-sources/site-qa/home-390.jpg) · [Visual contact sheet](asset-sources/site-qa/visual-review.jpg) · [Browser walkthrough](asset-sources/site-qa/walkthrough.webm)

## Coverage and findings

| Area | Observed result |
| --- | --- |
| Responsive layout | Chromium tested 1920 × 1080, 1440 × 900, 1366 × 768, 768 × 1024, 390 × 844 and 360 × 800. Each viewport rendered AUREL and had zero horizontal overflow. Screenshots were captured for each size. |
| Real-time interactions | Switched between all three hero exhibits, dragged, rotated by keyboard and scrubbed the assembly. Inspected the exploded composition and corrected camera bounds to keep the separated parts in frame. A targeted retest selected the core gasket, cleared the highlight and loaded the next exhibit without affecting shared materials. |
| Workshop, anatomy and contact | Streamed the room, switched all three views and returned to the poster. Verified component-note selection, research disclosure, awards, forward/reverse scrolling and the spring-driven contact sculpture. |
| Navigation and content | Validated all 14 static routes and internal link targets. Tested direct entry, refresh, browser back, mobile menu, skip link, keyboard focus, still-mode persistence and download of the two-page public CV. |
| Lumen | Exercised eight known question intents, all prompt buttons, the no-match response, guide close and Escape. Search uses published portfolio records and returns a relevant link. |
| Accessibility | axe-core reported zero WCAG 2/2.1 A and AA violations on the tested home, open guide, White Lies case, research index and background page. Fixed the home mark and guide button names after the first audit. Keyboard and reduced-motion tests supplement the automated scan. |
| Resilience | Passed reduced motion, disabled WebGL, an intentionally missing GLB, throttled network and JavaScript-disabled reading. The expected failed GLB request was isolated from the normal error counts. Normal Chromium checks recorded zero page or network errors. |
| Additional engine | Playwright WebKit 27.2 on Windows loaded live 3D, fit the viewport, opened a case and its CV link, answered the AgroSmart query and closed the guide at 1440 × 900 and 390 × 844. |
| External links | Checked 18 distinct HTTPS destinations. The Graft demo timed out once and returned HTTP 200 on retry. The regional LinkedIn attribution URL rejected the automated request with 999. The canonical contact URL returned 200. External availability can change independently of the build. |

## Visual review and handoff

Inspection uncovered a double image during the poster-to-canvas handoff, clipped exploded geometry and an oversized poster request on small screens. The final build switches to the renderer after the first draw, derives expanded camera framing from the posed geometry and serves an appropriately sized poster before initializing WebGL. The project feature uses an original rendered chess still and a separately labeled, numerically accurate research interval. The private helmet and unapproved project photographs are excluded.

The complete site was served on localhost with the production build. Physical Safari and Android testing, prolonged thermal behavior, field web vitals and appearance on the deployed domain were outside this run. The public résumé is a new composition of approved material and is ready for the owner's release review.

[Chromium results](asset-sources/site-qa/results.json) · [WebKit results](asset-sources/site-qa/webkit.json) · [Outbound checks](asset-sources/site-qa/external-links.json) · [Measured performance](PERFORMANCE_REPORT.md)

### Project display acceptance

Switched to ATRIUM on desktop and phone-width Chromium, confirmed the first-party screenshot loaded on demand, followed the case-study link and decoded the same 1280-pixel image on the direct HTML route. The display and its case study were visually inspected. [Chamber screenshot](asset-sources/site-qa/project-display.jpg) and [case-study screenshot](asset-sources/site-qa/project-capture.jpg).
