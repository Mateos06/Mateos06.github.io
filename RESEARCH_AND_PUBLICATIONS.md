# Research and publications

Generated from `content/portfolio.json`. Project metrics, methodology and contribution detail resolve from the linked case study.

## AgroSmart: Leveraging AI and Geospatial Technology for Advanced Agricultural Practices

A conference paper on one platform for crop diagnosis, supplier sourcing and VAT refund processing.

**Type:** Conference paper

**Publication status:** In the programme of the 6th ICITTBT 2026. The abstract is published in the Book of Abstracts, page 26, ISBN 9789928468017. The agenda lists it under a slightly shorter title. No DOI was found on 23 December 2026.

**Authors:** Luis Lamani, Elva Leka, Arsen Hamzaj, Bajram Haxhiu, Mateos Sharka

**Venue:** 6th International Conference on Innovation in Technology and Business Transformation (ICITTBT), Canadian Institute of Technology, Tirana

**Date:** 2026-06-04/2026-06-05

**ISBN:** 9789928468017

### Abstract

Many farming tools solve one problem at a time. The paper presents AgroSmart as a single workflow: it helps diagnose crop disease with AI, ranks nearby suppliers and prepares value-added tax refunds. A prototype shows that the parts can work together, with a chatbot to guide the farmer.

### Research questions

- Can one platform carry a farmer from a photographed symptom to a supplier and the paperwork that follows?

### Methodology

- Probabilistic grouping of diseases from an uploaded photograph.
- A multicriteria function ranks suppliers by relevance, availability and distance.
- Cloud-based, modular, service-oriented architecture.
- A prototype used to show that the approach is feasible.

### Findings

- The prototype demonstrates that the combined workflow is feasible.
- The abstract reports no accuracy figures, so none are given here.

### Contribution

Co-author and research contributor: research design, literature review, the three-layer service architecture, the plant diagnosis and supplier recommendation workflow, and the chatbot.

**Sources:** [Book of Abstracts, page 26](https://cit.edu.al/wp-content/uploads/2026/06/2026-Book-of-Abstract-isbn.pdf) · [Conference agenda](https://cit.edu.al/wp-content/uploads/2026/06/agenda-6th-conference.pdf) · [Conference page](https://cit.edu.al/6th-icittbt-2026-conference/)

## TEI-SNN — Albanian FX Benchmark

A reproducible study of whether technical events improve spiking-network forecasts of EUR/ALL and USD/ALL exchange rates.

**Type:** Time-series forecasting study

**Publication status:** Public research report. A related dataset of official Bank of Albania rates, events and dated forecasts is published on Mendeley Data.

**Venue:** Research report v0.4, public repository

**Date:** 2026-11

### Abstract

A benchmark of spiking neural networks for the Albanian lek. Leaky integrate-and-fire models read event-coded technical features and forecast EUR/ALL and USD/ALL, against statistical baselines and a recurrent network with the same inputs.

### Research questions

- Does an event-based spiking forecaster add predictive information under matched historical conditions?

### Methodology

- Causal features only, encoded as binary or hybrid events.
- Historical folds for 2024 and January to July 2026, pooled by mean absolute error.
- A prospective test was locked before the target dates and had not been scored in v0.4.

### Findings

- Five steps ahead, the hybrid spiking model had an error of 0.18710 ALL, against 0.19481 for AR(2).
- Twenty steps ahead, the binary spiking model had 0.45104, against 0.46345 for AR(2).
- The ranking changes with seed, fold and horizon. No general advantage, speed gain or energy saving is claimed.
- Adding European Central Bank data made the euro forecasts worse.

### Contribution

Research contributor: the spiking model, its event encodings and the comparison with recurrent and statistical baselines. Maintains the public repository.

See [TEI-SNN — Albanian FX Benchmark](PROJECT_CASE_STUDIES.md) for the wider scope and limitations.

**Sources:** [Research report](https://github.com/Mateos06/TEI-SNN-Albanian-FX-Benchmark/blob/0fd5ea347ee0b0cbe02a816649eff945ae6b2033/reports/v04/research_report.md) · [Repository](https://github.com/Mateos06/TEI-SNN-Albanian-FX-Benchmark) · [Related dataset on Mendeley Data](https://doi.org/10.17632/3h3v4zty24.1)

## White Lies — Is the First-Move Advantage Real?

Reproducible observational investigation of chess scoring and immediate opening responses. The case study preserves expected score, uncertainty, sampling scope and shared contribution attribution.

**Type:** Collaborative statistical research

**Publication status:** Public report and interactive research website; not peer reviewed

**Venue:** Public research website and repository

**Date:** 2026-11

### Abstract

A study of whether White’s first move brings a measurable advantage. It draws a stratified sample of 836,070 rated games from 97.5 million Lichess records of March 2025, weights each game by its chance of being sampled, and then asks how outcomes differ across Black’s immediate replies.

### Research questions

- Does White’s weighted expected score exceed 50% in the eligible March 2025 population?
- Do immediate Black replies differ in W/D/B outcomes or score spread within eligible cells?

### Methodology

- Stratified sampling with recorded inclusion probabilities, checked against a manifest before analysis.
- Expected score estimated with inverse-probability weights and 10,000 bootstrap replicates.
- Reply comparisons corrected with the Benjamini–Hochberg procedure.

### Findings

- White’s weighted expected score was 51.776% (95% interval 51.653 to 51.899%).
- Score differed across Black’s replies in 14 of 35 eligible cells.
- The study is observational. It does not show that moving first causes the difference.

### Contribution

Statistical analysis, the reproducible pipeline and its tests, the notebook, the final figures and the research website tooling. The study is shared work with Blevis Allushi, Shpëtim Shabanaj and Sarita Koci.

See [White Lies — Is the First-Move Advantage Real?](PROJECT_CASE_STUDIES.md) for the wider scope and limitations.

**Sources:** [Research website](https://blevis.github.io/White_Lies-Is_the_First-Move_Advantage_Real/) · [Repository](https://github.com/Blevis/White_Lies-Is_the_First-Move_Advantage_Real)

## Albania’s Brain Drain

Independent analytical investigation of migration-related economic and demographic indicators.

**Type:** Independent portfolio research

**Publication status:** Repository analysis; not peer reviewed

**Venue:** Public repository

**Date:** 2026-06

### Abstract

An independent analysis of migration, employment, economic development and demographic change in Albania. Public series are cleaned, organised in PostgreSQL, tested for association and extended to 2035 as conditional scenarios.

### Research questions

- How do recorded mobility, economic and demographic indicators relate?
- What conditional demographic scenarios can be explored through 2035?

### Methodology

- Python ETL with a data quality audit of World Bank, Eurostat and INSTAT series.
- Pearson and Spearman association, regression and ARIMA forecasts.
- Power BI reporting on the prepared tables.

### Findings

- Total population fell from 3,089,027 in 2000 to 2,377,128 in 2024, or 23.0% (World Bank).
- Recorded net migration was negative in every year of that period.
- Association between the series does not establish why people left.

### Contribution

Sole author: data preparation, database, statistical analysis, forecasts, dashboard and write-up.

See [Albania’s Brain Drain](PROJECT_CASE_STUDIES.md) for the wider scope and limitations.

**Sources:** [Repository](https://github.com/Mateos06/albania-brain-drain-analysis) · [World Bank series](https://data.worldbank.org/indicator/SP.POP.TOTL?locations=AL)

## The Tipping Point

Temporally separated predictive modelling of recorded card-paid taxi tips.

**Type:** Team educational ML study

**Publication status:** Public repository and research communication; no peer-review claim

**Venue:** Public repository and research page

**Date:** 2026

### Abstract

A study of whether trip information known before payment can predict a card tip of at least 25% of the fare. Models are trained on May 2026, tuned on June and judged once on July.

### Research questions

- Can pre-tip trip information rank eligible high-tip outcomes better than a constant baseline?

### Methodology

- Months are kept apart: train on May, choose on June, evaluate on July.
- Tip amount and total charge are excluded from the inputs.
- Average precision is compared with a constant-score baseline.

### Findings

- July average precision was 0.747, against 0.585 for the baseline.
- At the chosen threshold of 0.32, precision was 71.4% and recall 95.0% over 119,811 trips.
- Cash tips are not recorded, so the result covers card payments only.

### Contribution

The research paper with its build script and figures, the source data and its checksums. Model results belong to the team.

See [The Tipping Point — NYC Taxi Tip Lab](PROJECT_CASE_STUDIES.md) for the wider scope and limitations.

**Sources:** [Repository](https://github.com/Mateos06/my-ml-project) · [Live project](https://nyc-taxi-tip-lab-mateo.violetnashi2.chatgpt.site/)

## OncoLogic — Beat the Baseline

Baseline comparison with recall, precision, uncertainty and explicit clinical limitations.

**Type:** Team academic experiment

**Publication status:** Educational study; not clinical validation or peer-reviewed publication

**Venue:** Public repository

**Date:** 2026

### Abstract

A comparison between a one-measurement rule and multivariate models for finding malignant cases in the Wisconsin Diagnostic Breast Cancer data. The question is how many more cancers a model finds, and at what cost in false alarms.

### Research questions

- How does multivariate malignant-case detection compare with a perimeter-only rule?

### Methodology

- Stratified 80/20 split with five-fold comparison inside the training part.
- Model settings and threshold chosen on training data, then frozen.
- One comparison on 114 held-out cases.

### Findings

- Logistic regression found 41 of 42 malignant cases, with 5 false alarms.
- The perimeter rule found 30 of 42, with 2 false alarms.
- There is no clinical validation. The result is educational.

### Contribution

The notebook, the reproducible poster script and the data files. Results are reported for the team.

See [OncoLogic — Beat the Baseline](PROJECT_CASE_STUDIES.md) for the wider scope and limitations.

**Sources:** [Repository](https://github.com/Mateos06/OncoLogic)

## From AI-Assisted Plant Analysis to Digital Governance: Design and Implementation of an Intelligent Decision-Support Platform for Digital Agriculture in Albania

A journal paper on the AgroSmart platform, accepted for publication in IJACSA in 2026.

**Type:** Journal paper

**Publication status:** Accepted for publication in the International Journal of Advanced Computer Science and Applications (IJACSA), 2026. It has not appeared yet, so no DOI is given.

**Venue:** International Journal of Advanced Computer Science and Applications (IJACSA)

**Date:** 2026

### Abstract

The paper presents a platform that combines computer-vision plant diagnostics, weighted multi-criteria supplier ranking, role-based access control, fiscalization workflows, expense tracking and agricultural subsidy-readiness scoring.

### Research questions

- How should diagnosis, supplier ranking and assistance be designed so that each part can be evaluated on its own?

### Methodology

- Computer-vision plant diagnostics.
- Weighted multi-criteria supplier ranking.
- Role-based access control, fiscalization workflows, expense tracking and subsidy-readiness scoring.

### Findings

- Findings will be added here once the paper has appeared.

### Contribution

Co-author.

**Sources:** [AgroSmart website](https://agrosmartalbania.com)

## Publication policy

One conference paper and one accepted journal paper are listed. The title, authors and session of the conference paper were checked in the official Book of Abstracts and agenda; no DOI was found, so none is given. The journal paper follows the CV of December 2026 and has not appeared yet. Everything else here is a report, a public research website or a repository, and is labelled that way. Add a DOI, publisher or journal only after it has been verified at its source.
