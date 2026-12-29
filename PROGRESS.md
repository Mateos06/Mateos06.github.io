# Progress checkpoint — 23 December 2026

mateossharka.me is one portfolio with two connected 3D worlds. The Iron Man workshop at `/` covers identity, skills, research and achievements. Doctor Doom's fortress at `/doom/` holds the 14 projects. Both are static pages on GitHub Pages. The JARVIS assistant runs on a Cloudflare Worker backed by Google Gemini.

## This upgrade

| Brief | Status |
| --- | --- |
| **1. Doctor Doom is a theme, not the D.O.O.M. project** | Done. The fortress no longer belongs to D.O.O.M. The Invention Gallery holds one Doctor Doom mask on a pedestal. Near it, **Enter Doom Universe** appears and starts the crossing. The return control, the browser's Back button and a project link all lead back to the mask. |
| **2. The fortress as a project universe** | Done. Seven chambers with two projects each, a hall and a throne. All 14 verified projects have their own 3D object, a working demonstration, architecture, Mateos's contribution, results and links. D.O.O.M. is one exhibit, with Reina Qose's and Blevis Allushi's work named as theirs. |
| **3. The workshop as a place** | Done. A new building with baked light, real sky and water, floor reflections and a terrace. Scrolling walks one continuous path past 15 stops with no cuts. The visor opens, the reactor charges and its rings separate, the arm performs tasks, seven laboratory desks respond, and JARVIS sits on its table. |
| **4. Research laboratory** | Done. Seven studies, each with an instrument, an abstract, method, findings, contribution and links. See the verification table below. |
| **5. Fortress typography** | Done. Gothic lettering is limited to the opening title. Headings use Marcellus, text and controls use Manrope. |
| **6. Quality** | Done, within the limits in [QA_REPORT.md](QA_REPORT.md). Still mode, reduced motion, phones, no WebGL and no JavaScript all keep the full content. |

## Research verification

| Study | What was verified | What the site says |
| --- | --- | --- |
| AgroSmart conference paper | Listed in the [6th ICITTBT agenda](https://cit.edu.al/wp-content/uploads/2026/06/agenda-6th-conference.pdf) and printed in the [Book of Abstracts](https://cit.edu.al/wp-content/uploads/2026/06/2026-Book-of-Abstract-isbn.pdf), page 26, ISBN 9789928468017. Authors: Luis Lamani, Elva Leka, Arsen Hamzaj, Bajram Haxhiu, Mateos Sharka. | Conference paper, abstract published. No DOI was found, so none is claimed. |
| AgroSmart journal work | Accepted by IJACSA in 2026, according to the CV of 27 December 2026. It has not appeared yet. | Accepted journal paper. No results until it is published. |
| TEI-SNN | Figures match the public report, version 0.4. | Public research report. No claim of superiority, speed or energy savings. |
| White Lies | Figures match the public report. | Public report, not peer reviewed. Team result and individual contribution are separate. |
| Albania's Brain Drain | The decline of 23.0% from 2000 to 2024 matches World Bank data. | Repository analysis. The destination totals in the repository are left out because they count some people more than once. |
| The Tipping Point | Average precision of 0.747 against a baseline of 0.585. | Team study. |
| OncoLogic | 41 of 42 malignant cases found at the frozen threshold. | Course experiment, not clinical validation. |

A "Data in Brief" article was not found, so it is not mentioned on the site. The [Mendeley dataset](https://doi.org/10.17632/3h3v4zty24.1) exists, which corrects an earlier note here. Its only listed creator is "L, L", so the TEI-SNN record links it as a related dataset and does not claim it as Mateos's. A conference paper on spiking networks by Lamani, Leka, Barolli and Hoxha is not Mateos's and is not listed.

## Remaining work

**Owner actions**
1. Commit, push, then run **Publish the workshop** from the repository's Actions tab.
2. Deploy the Worker again (`npx wrangler deploy` in `worker/`), so JARVIS knows the new research records and KrestonFlow. Asked about KrestonFlow on 23 December, the deployed version had no record of it.
3. Rotate the Gemini keys that were shared in chat.
4. Test on a physical iPhone and an Android phone. A phone-sized window on a laptop is not a substitute.
5. Confirm the team and individual contribution for Smart Ambulance. Its repository asks for this too.
6. Check the CVs against the evidence: no Springer volume was found for the AgroSmart paper and no "Data in Brief" article for the spiking-network work.
7. If the AgroSmart paper receives a DOI, add it as `doi` in `content/portfolio.json`. The site then shows it.

**Decided by the owner on 22 December 2026**
- The fortress figure and the mask derive from the Doctor Doom model the owner supplied (CC BY 4.0). The character belongs to Marvel. See [LICENSES.md](LICENSES.md).
- The site ships the reworked Iron Man helmet. The source model is CC BY-NC 4.0 and the character design belongs to a third party. See [LICENSES.md](LICENSES.md).

**Engineering notes**
- The browser suites need a GPU and desktop Chrome, so they run locally, not in hosted CI.
- The entrance view draws the whole hall and issues the most draw calls of any stop. See [PERFORMANCE_REPORT.md](PERFORMANCE_REPORT.md).
- The earlier audit of the repository, its findings and their fixes are in this file's history at commit `fa623fd`.
