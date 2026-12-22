# Resume checkpoint

The implementation, local build and browser QA are complete. The portfolio has 14 physical HTML routes, including nine technical case studies, AgroSmart and VROYT profiles, a research index and a recruiter-readable professional background page. The existing custom domain still points to the current published site. Release is a separate manual action.

| Checkpoint | Files and outcome |
| --- | --- |
| Content and assets | The build reads approved records from content/portfolio.json. The CIT Tech Trek second-place award is attributed to the KrestonAlbania CRM, using Mateos’s supplied brief. VROYT is presented as Team OFFSCRIPT work, with no individually inferred ownership of a model or result. |
| Composition | web/layout.mjs and web/site.css render the editorial home, exhibition, mechanical anatomy, project index, lab, archive and contact. web/details.mjs builds case studies and professional background. |
| Interactions | web/app.mjs coordinates pointer and keyboard input, motion preferences, responsive navigation, asset tiers, assistant retrieval and scene visibility. web/scene.mjs owns one renderer, physics, lighting, clipping-safe assembly framing and named animation clips. |
| Original media | web/art/ contains the Blender chess illustration, AUREL poster camera and the public CV/social-card generator. The reduced-size mobile AUREL poster saves 88,592 bytes over the full version. |
| Static production output | web/build.mjs creates static routes, bundles local dependencies, checks media against the asset allowlist and verifies the output tree. The manual Pages workflow uploads dist only. |
| Browser checks | The Chromium suite covers six viewport sizes, accessibility scans, interaction and fault cases. WebKit independently loaded the live model, navigated and queried the assistant at two viewport sizes. See the [QA report](QA_REPORT.md). |

## Decisions and remaining release work

- Lumen uses local retrieval over approved portfolio records. It has no backend dependency, API key or microphone requirement.
- The new portfolio CV draws from public approved fields. Review that PDF before release. The previously missing owner-supplied CV was never substituted from a private document.
- The held helmet and third-party reference media remain outside the build. Actual externally hosted project demos are linked from applicable case studies. The site uses original editorial art and verified research values where cleared screenshots, portraits or certificate photographs have not been supplied.
- Physical iOS and Android profiling, deployed-origin Web Vitals and final owner review are outstanding. The Windows WebKit run is a separate engine check and does not certify Safari on iPhone.
- Use npm run build, npm run preview and npm test to resume. Regenerate the public CV after changing its source records. A release owner can dispatch the Pages workflow after reviewing the build. [Deployment](DEPLOYMENT.md)

VROYT attribution follows Mateos’s public account of the project and award. [Public source](https://al.linkedin.com/in/mateos-sharka-31143a336)

## Final project-media checkpoint

Added a real screenshot of the ParadigmCart engine walkthrough to the approved media inventory, its case study, the interactive ATRIUM exhibit and the south workshop display. The capture is 30,338 bytes. The complete Chromium suite and the WebKit project-navigation check cover the integrated result.
