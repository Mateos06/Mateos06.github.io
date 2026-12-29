# Project case studies

Generated from `content/portfolio.json`. Results are project-level unless explicitly identified otherwise.

## White Lies — Is the First-Move Advantage Real?

**ID:** `white-lies` · **Categories:** Data Science, Research, Statistical Research, Probability, Big Data Analytics · **Status:** Completed scoped March 2025 analysis; public research website

A reproducible statistical investigation of White’s expected score and Black’s immediate opening replies, using 836,070 sampled games from a scan of 97.5 million Lichess records.

### Problem and objective

Does White receive more than half the available points in recorded chess games, and do outcomes differ across Black’s immediate replies? The study measures effect size and uncertainty while accounting for unequal sampling and measured rating differences.

### Approach and implementation

The pipeline validates a deterministic stratified sample, estimates weighted expected score, tests color symmetry, examines immediate replies to 1.e4 and 1.d4, and publishes reproducible tables, figures and a static aggregate-data explorer. The website displays saved results rather than running fresh statistical tests.

### Data and population

Rated standard Lichess games played March 1–31, 2025, restricted to blitz, rapid and classical under documented eligibility rules. Collection took place in November 2026. A scan of 97,512,351 source games yielded 836,070 analyzed games; these are distinct counts. Baseline inclusion is 1%, with 10% overrides for classical and rating bands 2200/2500. The full monthly archive is not the analysis sample.

### Mateos’s role

Research engineering contributor — statistical analysis, reproducibility and research publication tooling

### Individual contributions

- Organized the project structure and contributed project documentation in commit 52551cd.
- Added March-specific H1/H2 orchestration, sampling-aware statistical extensions, fail-closed provenance and record validation, and analysis/report generation in commit 1fcd3bc.
- Reworked the executable analysis notebook to run the shared offline pipeline and explain provenance, EDA, weighted score estimation, tests and robustness checks.
- Added automated statistical, artifact and provenance tests, exported results, the scientific report and eleven final scientific figures in the same research implementation commit.
- Added the MkDocs research publication, aggregate-only export, explorer interface, synchronized report assets and publication validation tooling in commit bd849da.
- Extended site validation and browser smoke scripts and documented publication implementation in commit f4d483f.

### Team contributions

- Blevis contributed the original skeleton, game collector and Explorer/H2 groundwork; Mateos’s later orchestration reuses and extends this work.
- Shpëtim Shabanaj contributed the March Parquet dataset update and later research-site revisions.
- Sarita Koci contributed a separate interactive project website commit. The archived Streamlit interface is distinct from the primary MkDocs publication.
- Reported outcomes describe the shared project. Commit authorship supports the stated implementation scope and does not establish sole ownership of the research or data collection.

### Technical architecture

- Lichess monthly PGN/Zstandard stream → deterministic game-ID sampling → Parquet and manifest.
- src/validation.py → eligibility checks, checksum/provenance checks and sequential cleaning ledger.
- src/run_analysis.py → EDA, H1/H2 modules, statistical helpers, reporting and PNG/PDF exports; analysis.ipynb invokes the shared offline implementation.
- scripts/build_docs_assets.py → source-hashed aggregate JSON and synchronized reports → Material for MkDocs → GitHub Pages. Documentation builds do not rerun the scientific analysis.

### Methodology and evaluation

- Validate source period, completion flag, checksum, sample probabilities, row counts, per-cell accounting, IDs and outcomes before inference. The report records zero additional cleaning exclusions.
- Define White score as 1 for a win, 0.5 for a draw and 0 for a loss. Estimate the weighted mean with inverse inclusion probabilities; distinguish expected score, outright win share and decisive-game win rate.
- Use seed 202503 and 10,000-replicate Poisson multiplier ratio bootstrap intervals with Bernoulli finite-population correction, allowing both numerator and denominator to vary.
- Test H1 with draw-preserving multinomial null simulations. The one-sided Monte Carlo p-value is approximately 9.999e-05, the 1/10001 simulation floor, not zero. Exact decisive-game binomial checks apply to the unweighted estimate.
- Apply Benjamini–Hochberg correction to 38 eligible secondary H1 subgroup tests, excluding the prespecified primary test.
- For H2, compare immediate replies within first-move/speed/rating-band cells, requiring a band lower bound of at least 1200, 200 observed games per reply and two eligible replies. Correct score-spread and full W/D/B-distribution tests in separate BH families.
- Evaluate rating restrictions, a natural cubic rating-difference spline with speed-band intercepts, equal-rating standardization, shared-player dyadic covariance sensitivity, reply thresholds, game length and time forfeits.
- Export eleven scientific figures plus machine-readable results, record the environment and keep routine reproduction offline with the validated Parquet file and adjacent manifest.

### Technical challenges

- Unequal inclusion probabilities require weighting without treating estimated population totals as an independent sample size.
- Draws produce a three-valued outcome; a score above 50% can coexist with an outright White win share below 50%.
- Repeated players, sparse reply cells, overlapping comparisons and nonrandom opening choices constrain inference.
- The publication must keep reports, figures and aggregate explorer data synchronized without exposing game-level identifiers.

### Limitations

- Observational findings describe one platform, one month and selected rated time controls; they do not identify causal effects of moving first or selecting a defense.
- H2 score-spread evidence falls from 14/35 cells to 1/28 under the near-equal-rating restriction. Reduced power and confounding can both contribute; no stable objective defense ranking follows.
- Repeated-player dependence remains a concern. Dyadic checks cover the primary score, adjusted contrast and two representative H2 cells; most H2 simulations assume independent games. BH guarantees rely on standard dependence assumptions.
- Marginal confidence intervals are not simultaneous or selection-adjusted. Sparse groups are inconclusive rather than evidence of equality.
- Restricting games to at least 40 plies reduces the score to 50.769% and changes the target population. The analysis does not establish a universal 1.776-point effect.
- Archived Explorer aggregates lack authenticated historical dates and rating alignment; full-year, Masters and validated full ECO mapping are not completed claims.
- This is a public reproducible research report and website, not a peer-reviewed publication. This portfolio review inspected code and recorded results; it did not rescan the source archive or rerun the research.

### Future work

- Extend to additional months with separate validated manifests and month-aware sensitivity checks.
- Authenticate Explorer query/response sidecars and resolve filter/rating equivalence before making numeric source comparisons.

### Engineering lessons

- Validate the sampling design and estimand before interpreting statistical significance.
- Report effect sizes, uncertainty, robustness and dependence assumptions together.
- Use a shared computational pipeline and aggregate exports to keep notebooks, reports and publication content consistent.

### Project-level results

- **Source games scanned: 97,512,351** — Source stream before eligibility and sampling; not the analyzed N.
- **Sampled games analyzed: 836,070** — Eligible March 2025 rated standard Lichess games.
- **Weighted expected score for White: 51.776%** — Win=1, draw=0.5, loss=0; inverse-probability weighted. 95% CI: 51.653–51.899%.
- **Excess score over neutral 50%: 1.776 percentage points** — Absolute difference in expected score, not relative improvement or a causal effect.
- **Weighted White outright-win share: 49.533%** — Excludes draw half-points from the numerator; distinct from expected score.
- **Replicates per final simulation procedure: 10,000** — Recorded random seed 202503; Monte Carlo floor 1/10001.
- **Final scientific figures: 11** — Final analysis set, exported in PNG/PDF; legacy figures are separate.
- **H2 score-spread rejections: 14 of 35 eligible cells** — Separate BH correction; observational reply associations.
- **H2 W/D/B distribution rejections: 15 of 35 eligible cells** — Separate BH family from score-spread tests.

**Technologies:** Python, NumPy, pandas, SciPy, Patsy, Matplotlib, Seaborn, PyArrow, Parquet, Jupyter Notebook, Requests, Zstandard, lxml, python-dotenv, pytest, nbclient, tabulate, MkDocs, Material for MkDocs, Markdown, pymdown-extensions, GitHub Pages, JavaScript

[Repository](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real) · [External demonstration or research website](https://blevis.github.io/White_Lies-Is_the_First-Move_Advantage_Real/)

**Evidence:** [wl-readme](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/README.md), [wl-report](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/reports/FINAL_RESEARCH_REPORT.md), [wl-h1](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/results/h1_summary.json), [wl-h2](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/results/h2_summary.json), [wl-notebook](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/analysis.ipynb), [wl-requirements](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/requirements.txt), [wl-docs-requirements](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/requirements-docs.txt), [wl-research-contribution](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/1fcd3bc10a9431b1564834530faca32d3187cab4), [wl-publication-contribution](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/bd849dad85444c716309d8254705c20d4ad64c15), [wl-site-checks-contribution](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/f4d483f8ee2308620765d847f0de46fbbcc079ba), [wl-structure-contribution](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/52551cd8bffdca8dbf3d979ce9361f801c498be0), [wl-collector-team](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/b3c61967826cd40facb7a814ec4a7d9248022628), [wl-dataset-team](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/ffb988cdcd644bdd4d9d180da1d0273441d250d0), [wl-site-revision-team](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/commit/5c19792d9b172fe1cedb626f19a369fb8066237a), [wl-about](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real/blob/5c19792d9b172fe1cedb626f19a369fb8066237a/docs/project/about.md), [wl-live](https://blevis.github.io/White_Lies-Is_the_First-Move_Advantage_Real/)

## Graft

**ID:** `graft` · **Categories:** Applied AI, Enterprise AI, Human-in-the-Loop Systems · **Status:** Portfolio prototype / research implementation

Evidence-driven onboarding and operational readiness software that connects cited AI findings to accountable follow-up and human approval.

### Problem and objective

Make onboarding readiness decisions traceable to evidence and accountable owners.

### Approach and implementation

The team platform extracts cited claims, detects conflicts, routes follow-ups and records human readiness decisions. The README task split specifically assigns Mateos the AI interface, hooks and types.

### Mateos’s role

AI Experience UI Developer / AI Developer, Team K

### Individual contributions

- Built the case-level AI agent panel and Ask Graft conversational interface.
- Integrated agent/ask APIs, execution traces and proposal accept/dismiss workflows with role-aware interaction.

### Team contributions

- Blevis: platform and delivery; Vigen: AI agents and evaluation; Klea: product UI. Mateos’s scope is AI experience integration.

### Limitations

- Team architecture and model-evaluation results are not individually attributed to Mateos.
- Public demonstration software; no customer deployment or independent productivity improvement is claimed.

**Technologies:** React, TypeScript, FastAPI, PostgreSQL, Ollama

[Repository](https://github.com/Blevis/Graft) · [External demonstration or research website](https://graft-560i.onrender.com/)

**Evidence:** [graft-readme](https://github.com/Blevis/Graft/blob/main/README.md)

## EnergyShield AI

**ID:** `energyshield` · **Categories:** Applied AI, Machine Learning, Energy Analytics, Anomaly Detection · **Status:** Portfolio prototype / research implementation

Weather-aware smart-meter analysis and inspection-priority prototype for investigating non-technical electricity losses.

### Problem and objective

Prioritize suspicious consumption patterns for review when inspection capacity is limited.

### Approach and implementation

The repository documents data ingestion and cleaning, weather context, expected-consumption prediction, Isolation Forest and supervised Random Forest where labels exist, with customer/area risk views.

### Mateos’s role

Solo Developer

### Individual contributions

- Developed the smart-meter analysis, feature engineering, model and risk-prioritization prototype.
- Built role-based Streamlit dashboards and an optional Gemini operations assistant prototype.

### Methodology and evaluation

- Adapt SGCC/STEG-style input to a canonical analytical format.
- Engineer consumption, peer and weather features; separate unsupervised anomaly signals from supervised probabilities.
- Use task-appropriate classification/regression evaluation; no unverified score is promoted.

### Limitations

- Prototype risk scores support investigation and do not establish electricity theft.
- No commercial adoption or OSHEE deployment is claimed.
- Repository documentation supports the feature description; this review did not execute the platform.

**Technologies:** Python, pandas, NumPy, scikit-learn, Streamlit, Plotly, Folium, Joblib, Gemini API

[Repository](https://github.com/Mateos06/energyshield-ai)

**Evidence:** [energyshield-readme](https://github.com/Mateos06/energyshield-ai/blob/main/README.md)

## Kantora

**ID:** `kantora` · **Categories:** Applied AI, Construction Technology, Enterprise Engineering · **Status:** Portfolio prototype / research implementation

Construction workflow and visualization prototype for evidence review, project progress and client reporting.

### Problem and objective

Connect internal construction evidence and approvals to understandable client updates.

### Approach and implementation

The current demo separates proposed internal progress, reviewed evidence and published customer updates. Role-specific views and conceptual 3D assets illustrate workflow rather than measured reconstruction.

### Mateos’s role

Tech Lead Developer, Team Vanguard

### Individual contributions

- Contributed AI-assisted visualization concepts, construction workflows, dashboard development and technical presentations.
- Committed the interactive Next.js demo update; the demonstration implements synthetic evidence review and publication flows.

### Team contributions

- Vanguard’s startup and competition work is a team outcome; later demo revisions also have other authors.

### Limitations

- The demonstration uses synthetic figures, prebuilt conceptual geometry and simulated reconstruction.
- No external AI service or COLMAP execution is present in the reviewed demo.
- Client-side role guards and localStorage demonstrate workflows; they are not production authorization.
- No founder title is assigned.

**Technologies:** Next.js, React, TypeScript, Zustand, 3D GLB assets

[Repository](https://github.com/Mateos06/kantora-next-demo)

**Evidence:** [kantora-readme](https://github.com/Mateos06/kantora-next-demo/blob/main/README.md), [kantora-contribution](https://github.com/Mateos06/kantora-next-demo/commit/1a198a8cc1917265119b31cc63711a675f9f11b2)

## Albania’s Brain Drain

**ID:** `brain-drain` · **Categories:** Data Science, Research, Econometrics · **Status:** Portfolio prototype / research implementation

Independent portfolio analysis of migration, employment, economic development and demographic change in Albania.

### Problem and objective

Investigate how recorded mobility and economic/demographic indicators relate to Albania’s brain drain.

### Approach and implementation

A documented workflow connects public data, cleaning, database organization, correlation/regression analysis, forecasting to 2035 and reporting.

### Data and population

World Bank, Eurostat, INSTAT and migration survey/report material; coverage varies by indicator.

### Mateos’s role

Independent Researcher

### Individual contributions

- Contributed the analytical project and research write-up, including public-data preparation and interpretation.
- The repository documents ETL, PostgreSQL organization, exploratory/statistical analysis, forecasting and Power BI reporting.

### Methodology and evaluation

- Python ETL and data quality auditing.
- Pearson/Spearman association, regression and ARIMA forecasting where documented.
- Separate residence-permit categories and avoid double-counting totals and subcategories.

### Limitations

- Eurostat arrivals are a mobility proxy, not an exact count of everyone emigrating from Albania.
- Correlation does not establish migration causes; forecasts are conditional scenarios.
- World Bank figures give a population of 3,089,027 in 2000 and 2,377,128 in 2024, a fall of 23.0%. This counts births and deaths as well as migration.
- Independent portfolio research, not a peer-reviewed publication.

### Project-level results

- **Population change, 2000 to 2024: −23.0%** — World Bank total population: 3,089,027 in 2000 and 2,377,128 in 2024. It includes births and deaths as well as migration.

**Technologies:** Python, pandas, NumPy, SciPy, Statsmodels, scikit-learn, PostgreSQL, SQL, Power BI, Jupyter Notebook

[Repository](https://github.com/Mateos06/albania-brain-drain-analysis)

**Evidence:** [brain-drain-readme](https://github.com/Mateos06/albania-brain-drain-analysis/blob/main/README.md), [brain-drain-contribution](https://github.com/Mateos06/albania-brain-drain-analysis/commit/75aab9cd225baaf9d4c3b4a73291b19041aab3c3), [worldbank-population](https://data.worldbank.org/indicator/SP.POP.TOTL?locations=AL)

## OncoLogic — Beat the Baseline

**ID:** `oncologic` · **Categories:** Machine Learning, Data Science, Academic Research · **Status:** Portfolio prototype / research implementation

Team C / Group 3 educational comparison of multivariate breast-cancer classification against a perimeter-only baseline.

### Problem and objective

Compare malignant-case detection and additional false alarms across a baseline rule and multivariate models.

### Approach and implementation

The experiment uses a stratified 80/20 split, five-fold training comparisons, scaling, training-based configuration and threshold selection, followed by a frozen-test comparison.

### Data and population

Wisconsin Diagnostic Breast Cancer dataset: 569 observations, 30 numerical features. Malignant is the positive class.

### Mateos’s role

Repository contributor; reviewed contribution includes notebook, poster generation and data artifacts

### Individual contributions

- Uploaded the reviewed notebook, reproducible poster script, raw data and dependency files in commit 79de768.
- Contribution evidence supports the submitted implementation; model results are reported as team experiment outcomes.

### Limitations

- Original full-dataset exploration and test visibility preceded revision; the comparison is not an untouched prospective evaluation.
- No independent clinical validation; educational results cannot establish diagnostic suitability.
- Do not attribute all Team C work to Mateos.

### Project-level results

- **Logistic regression recall: 97.6% (41/42 malignant test cases)** — Repository-reported frozen test; baseline recall 71.4%, gain 26.2 percentage points; precision 89.1%, F1 0.932.

**Technologies:** Python, scikit-learn, Jupyter Notebook

[Repository](https://github.com/Mateos06/OncoLogic)

**Evidence:** [oncologic-readme](https://github.com/Mateos06/OncoLogic/blob/main/README.md), [oncologic-contribution](https://github.com/Mateos06/OncoLogic/commit/79de768dc413d7f056b55dc362932116b4cc52ed)

## The Tipping Point — NYC Taxi Tip Lab

**ID:** `tipping-point` · **Categories:** Machine Learning, Data Science, Research · **Status:** Portfolio prototype / research implementation

Team D study predicting whether an eligible card-paid taxi trip has a recorded tip of at least 25% of meter fare.

### Problem and objective

Evaluate recorded card-tip prediction at payment time using trip information available before tip entry.

### Approach and implementation

Train on May, select features/model/threshold on June, and evaluate the frozen choice on July. Tip amount and total charge must not enter predictors.

### Data and population

600,000 instructor-supplied raw NYC taxi records for May–July 2026; final July evaluation includes 119,811 eligible card-paid trips.

### Mateos’s role

Repository contributor — research communication and reproducibility artifacts

### Individual contributions

- Added original instructor data and source checksums.
- Contributed the research paper, its build script and figures; these are directly supported by reviewed commits.
- Team model outcomes are presented at project level; sole model-development ownership is not asserted.

### Limitations

- Cash tips are unobserved rather than zero generosity.
- Educational recorded-tip analysis does not establish passenger generosity or justify service allocation.
- Reported results belong to the shared study.

### Project-level results

- **July average precision: 0.747 versus 0.585 constant-score baseline** — AP is a ranking measure, not accuracy. Selected depth-eight tree, threshold 0.32; precision 71.4%, recall 95.0%.

**Technologies:** Python, pandas, scikit-learn, MkDocs Material, JavaScript, Apache ECharts

[Repository](https://github.com/Mateos06/my-ml-project) · [External demonstration or research website](https://nyc-taxi-tip-lab-mateo.violetnashi2.chatgpt.site/)

**Evidence:** [tipping-point-readme](https://github.com/Mateos06/my-ml-project/blob/main/README.md), [tipping-point-contribution](https://github.com/Mateos06/my-ml-project/commit/9ff6b2772fe3e873d5dde4bcf208954927050537)

## UniAssist

**ID:** `uniassist` · **Categories:** Natural Language Processing, Academic Project · **Status:** Portfolio prototype / research implementation

Source-attributed English university-information corpus and Week 1–3 NLP experiments for a proposed information retrieval service.

### Problem and objective

Prepare attributable educational text and investigate preprocessing behavior before building search or a chatbot.

### Approach and implementation

Twenty English documents preserve source metadata and time-sensitivity notes; three notebooks compare NLP methods and explain errors.

### Mateos’s role

Repository implementation contributor

### Individual contributions

- Authored the initial corpus and Week 1–3 NLP analysis commit.
- The reviewed documentation covers corpus validation, tokenization comparisons, stemming, lemmatization and WordNet experiments.

### Limitations

- The project is not an official university information service.
- TF-IDF/BM25 search, autocomplete and a grounded chatbot are future work in the reviewed README.
- Do not quote time-sensitive corpus summaries as current university rules.

**Technologies:** Python, NLTK, spaCy, Jupyter Notebook

[Repository](https://github.com/Mateos06/UniAssist-Intelligent-University-Information-Chatbot-and-Search-Engine)

**Evidence:** [uniassist-readme](https://github.com/Mateos06/UniAssist-Intelligent-University-Information-Chatbot-and-Search-Engine/blob/main/README.md), [uniassist-contribution](https://github.com/Mateos06/UniAssist-Intelligent-University-Information-Chatbot-and-Search-Engine/commit/4ec8cb7006f5d992b6092559142273285a3d0725)

## ParadigmCart

**ID:** `paradigmcart` · **Categories:** Software Engineering, Programming Paradigms · **Status:** Portfolio prototype / research implementation

Four independent JavaScript shopping-cart engines with a shared contract for comparing programming paradigms and output consistency.

### Problem and objective

Solve one cart/discount specification with four programming styles and compare their behavior.

### Approach and implementation

A selected engine updates state; all four engines summarize the same cart so shared requirements and consistency can be inspected.

### Mateos’s role

Implementation contributor

### Individual contributions

- Authored the initial imperative, procedural, functional and object-oriented engines, shared application integration and tests.
- Built the comparison workflow and standalone demonstration.

### Limitations

- A supporting engineering project, rather than an AI/ML project.

**Technologies:** JavaScript, HTML, CSS, Node.js

[Repository](https://github.com/Mateos06/ParadigmCart) · [External demonstration or research website](https://paradigmcart.netlify.app/)

**Evidence:** [paradigmcart-readme](https://github.com/Mateos06/ParadigmCart/blob/main/README.md), [paradigmcart-contribution](https://github.com/Mateos06/ParadigmCart/commit/5a792a247d6175e7a696dc00c452e8d988bf06cc)

## D.O.O.M. — Data Orchestration & Optimization Machine

**ID:** `doom` · **Categories:** Machine Learning, Software Engineering · **Status:** In development

A team-built analysis workbench that takes a CSV from a question to a reproducible model comparison and report.

### Problem and objective

How can an analyst check whether a fitted model beats a simple baseline on uploaded tabular data?

### Approach and implementation

Model Arena compares candidates on the same training folds and evaluates the selected configuration on a reserved holdout.

### Mateos’s role

Model intelligence developer in a three-person Holberton School Albania team

### Individual contributions

- Built supervised and clustering experiments, baseline comparisons, model charts, Model Arena and Cluster Explorer.

### Team contributions

- Reina Qose built data ingestion, profiling and preprocessing. Blevis Allushi built the orchestration, assistant and reporting systems. All three agreed the shared contracts.

### Technical architecture

- Shared contracts connect the data, model and orchestration engines to the Streamlit interface.

### Methodology and evaluation

- Five-fold model selection within the training split. The selected candidate and dummy baseline are then scored on the same holdout.

### Limitations

- The README lists edge-case testing and release work as open. Duplicate rows affect the interpretation of raw White Wine results.

### Project-level results

- **Wine holdout macro F1: 0.971** — Logistic regression. The most-frequent baseline scored 0.187 on this split.

**Technologies:** Python, scikit-learn, Streamlit, pandas

[Repository](https://github.com/Mateos06/D.O.O.M)

**Evidence:** [doom-readme](https://github.com/Mateos06/D.O.O.M/blob/ab3aab8ffff23875f83da0c714a42f35d679f2b8/README.md), [doom-bench](https://github.com/Mateos06/D.O.O.M/blob/ab3aab8ffff23875f83da0c714a42f35d679f2b8/docs/benchmarks.md)

## TEI-SNN — Albanian FX Benchmark

**ID:** `tei-snn` · **Categories:** Research, Machine Learning · **Status:** Historical evaluation complete. Prospective collection underway.

A reproducible study of whether technical events improve spiking-network forecasts of EUR/ALL and USD/ALL exchange rates.

### Problem and objective

Does an event-based spiking forecaster add predictive information under matched historical conditions?

### Approach and implementation

Compare binary and hybrid leaky integrate-and-fire networks with statistical and same-input recurrent controls.

### Mateos’s role

Research contributor

### Individual contributions

- Contributed to the TEI-SNN model and its event encodings, using official Bank of Albania exchange rates.
- Compared the spiking models with recurrent and statistical baselines, using walk-forward validation.
- Maintains the public repository with the experiment code, instructions and decision records.

### Technical architecture

- Causal features feed event encoders, forecasting windows and matched model families. Fold manifests and forecasts are archived.

### Methodology and evaluation

- Compare forecast errors over one, five and twenty recorded observations. Separate historical development from the locked prospective evaluation.

### Limitations

- Rankings vary with fold, seed and horizon. Drift won against both spiking models on the reported partial 2026 H5 and H20 comparisons. Independent confirmation remained unscored in v0.4.

### Project-level results

- **Pooled historical EUR H5 MAE: 0.18772 ALL** — Binary LIF. The AR(2) comparator measured 0.19481 ALL on the development folds.

### Pooled historical EUR/ALL mean absolute error (ALL)

| Model | Five observations | Twenty observations |
| --- | --- | --- |
| AR(2) | 0.19481 | 0.46345 |
| Binary LIF | 0.18772 | 0.45104 |
| Hybrid LIF | 0.18710 | 0.47510 |

Development folds only. Rankings vary by period and horizon. The independent prospective test remained unscored in v0.4.

**Technologies:** Python, PyTorch, NumPy

[Repository](https://github.com/Mateos06/TEI-SNN-Albanian-FX-Benchmark)

**Evidence:** [tei-report](https://github.com/Mateos06/TEI-SNN-Albanian-FX-Benchmark/blob/0fd5ea347ee0b0cbe02a816649eff945ae6b2033/reports/v04/research_report.md), [tei-decision](https://github.com/Mateos06/TEI-SNN-Albanian-FX-Benchmark/blob/0fd5ea347ee0b0cbe02a816649eff945ae6b2033/reports/v04/decision_memo.md)

## Smart Ambulance Route Optimizer

**ID:** `smart-ambulance` · **Categories:** Software Engineering, Algorithms · **Status:** Completed course project; public repository

A 3D emergency-dispatch simulator in Java that routes ambulances through a weighted city graph and compares Dijkstra with A*.

### Problem and objective

Which ambulance should answer a call, and which route costs least when roads carry different travel costs?

### Approach and implementation

The city is an undirected weighted graph stored as an adjacency list. The program picks the ambulance with the cheapest path, animates the trip to the patient and back to hospital, and reports how many intersections each algorithm visited.

### Mateos’s role

Author of the public repository

### Individual contributions

- Published the Java 21 and JavaFX implementation: graph model, BFS, DFS, Dijkstra and A*, nearest-ambulance selection and the 3D city view.
- Corrected the A* heuristic. Raw coordinate distance overestimated the road costs, so it is now scaled by the smallest cost per unit of distance in the graph.
- Prepared the repository with a Maven build, JUnit tests for the graph algorithms and an MIT licence.

### Team contributions

- The project began as university coursework in Data Structures and Algorithms. The repository names no other contributors.

### Technical architecture

- Model: 15 places and 28 roads with travel costs from 1 to 20.
- Algorithms: BFS, DFS, Dijkstra and A*, each recording the order in which it visits places.
- Graphics: a JavaFX 3D city with roads, hospitals, ambulances and a camera controller.
- Interface: a control panel, a dashboard and live route statistics.

### Methodology and evaluation

- Dijkstra is the reference for the cheapest path.
- A* uses straight-line distance multiplied by a safe scale, so it never overestimates and returns the same cost.

### Limitations

- The road network is a demonstration graph with invented travel costs. It is not real map or traffic data.
- It is an algorithms exercise and has not been used in emergency dispatch.

**Technologies:** Java 21, JavaFX 3D, Maven, JUnit

[Repository](https://github.com/Mateos06/smart-ambulance-route-optimizer)

**Evidence:** [ambulance-readme](https://github.com/Mateos06/smart-ambulance-route-optimizer/blob/64a86f6059a3d33c7755171ca7b8c78a1921907f/README.md), [ambulance-graph](https://github.com/Mateos06/smart-ambulance-route-optimizer/blob/64a86f6059a3d33c7755171ca7b8c78a1921907f/src/main/java/utils/GraphGenerator.java), [ambulance-notes](https://github.com/Mateos06/smart-ambulance-route-optimizer/blob/64a86f6059a3d33c7755171ca7b8c78a1921907f/docs/PROJECT_NOTES.md)

