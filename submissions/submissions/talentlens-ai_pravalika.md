# TalentLens AI — Intelligent Candidate Ranking Engine

---

## Attendee/Team Details

**Name:** Pravalika  
**GitHub Username:** [@pravalika2307](https://github.com/pravalika2307)  
**LinkedIn Profile:** https://www.linkedin.com/in/pravalika2307  
**GitHub Project Repository:** https://github.com/pravalika2307/talenteval-AI

---

## Problem Statement Selected

```txt
Problem statement 1
```

---

## Project Description

**TalentLens AI** is an end-to-end AI-powered candidate ranking and evaluation system built to automate the shortlisting of 100 top candidates from a pool of 100,000 profiles against a Senior AI Engineer job description.

- **What is it about?** An intelligent recruitment pipeline that ingests candidate profiles, de-biases the data, computes multi-dimensional scores, and produces a validator-compliant ranked `submission.csv`.
- **Who is it for?** Recruiters, hiring managers, and HR teams who need fast, fair, and explainable candidate shortlisting at scale.
- **What problem does it solve?** Eliminates manual resume screening bias, reduces shortlisting time from days to minutes, and provides full explainability for every ranking decision.
- **How does it help the user?** Delivers a ranked top-100 candidate list with AI-generated Chain-of-Thought (CoT) recruiter justifications — exported as a CSV instantly.

---

## Approach

1. **Understood the JD:** Parsed the Senior AI Engineer job description and extracted structural keyword signals (skills, experience, domain).
2. **User flow designed:** Candidate data → anonymization → semantic scoring → ranking → dashboard visualization → CSV export.
3. **Features built:**
   - 9-module scoring pipeline (Semantic TF-IDF, Career Depth, GitHub Activity, FutureFit, Recruitability, De-biasing)
   - Pronoun/name/location anonymization to enforce de-biasing compliance
   - CoT AI narrative generation per candidate
   - Interactive HTML dashboard with radar charts, candidate comparison, and evidence panels
4. **AI usage:** TF-IDF vectorization + cosine similarity for semantic candidate-JD matching; local scoring engine for explainable ranking; optional Gemini/Groq API integration for narrative generation.
5. **What makes it different:** Zero-dependency offline mode, full explainability trail, glassmorphic interactive dashboard, and a deterministic scoring formula compliant with hackathon validator expectations.

---

## Tech Stack and Tools Used

**Frontend:** Vanilla HTML5, Vanilla CSS3 (Glassmorphic design system), Vanilla JavaScript (ES6), Native SVG Canvas charts  
**Backend:** Python 3.9+, Pandas, NumPy, Scikit-Learn (TF-IDF Vectorization)  
**Database:** In-memory (CSV-based pipeline, no external DB required)  
**AI Tools/API:** Gemini API (optional CoT narrative), Groq API (optional), local TF-IDF semantic matching  
**Cloud/Deployment:** Vercel (static frontend), local Python execution  
**Other Tools:** GitHub, Postman (API testing)

---

## Key Features

1. **De-Biasing Engine** — Automatically redacts names to `[NAME_REDACTED]`, converts gendered pronouns to they/their, and masks location identifiers to enforce fairness.
2. **9-Module Scoring Pipeline** — Aggregates Semantic Similarity, Career Depth, Skills Match, GitHub Activity, FutureFit Index, and Recruitability into a single deterministic total score.
3. **Interactive Dashboard (TalentLens X)** — Glassmorphic recruiter dashboard with radar chart competency overlays, side-by-side candidate comparison, and evidence panel breakdowns.
4. **Chain-of-Thought Justifications** — Every ranked candidate gets an AI-generated narrative explaining exactly how their score was derived from verifiable career evidence.
5. **Zero-Dependency Offline Mode** — Both dashboard apps are fully client-side compatible; local Python engine requires no live network calls.
6. **Validator-Compliant CSV Export** — `submission.csv` contains top-100 ranked candidates in the exact format required by the hackathon evaluator.

---

## What is Working?

- Full end-to-end pipeline: candidate ingestion → anonymization → TF-IDF scoring → ranking → CSV export
- `app.py` local execution produces a compliant `submission.csv` (Top 100 candidates with scores and CoT reasons)
- `test_app.py` integration test suite (mock candidates: Perfect AI, CV Specialist, Consulting Developer)
- Interactive `talentlens_x.html` dashboard with autoplay demo mode, radar charts, candidate comparison
- `submission_demo.html` static results viewer
- Vercel deployment of static frontend
- Monotonically decreasing scores from Rank #1 (77.24) to Rank #100

---

## What is Still in Progress?

- Real-time streaming of scoring progress via WebSocket
- Batch re-ranking with recruiter feedback loop (human-in-the-loop)
- Enhanced GitHub repository activity scoring via live GitHub API calls
- Multi-JD support (currently tuned for one JD at a time)

---

## Screenshots or Demo

**Deployed Link:** https://talenteval-ai.vercel.app  
**Demo Video Link:** *(available on request)*  
**GitHub Repository:** https://github.com/pravalika2307/talenteval-AI  

Screenshots available in `assets/screenshots/`:
- `dashboard_view.png` — Interactive app landing
- `workflow_stepper.png` — Live stepper animation
- `top_podium.png` — Top 3 candidate podium
- `evidence_panel.png` — Truth Engine evidence
- `candidate_comparison.png` — Side-by-side Rank 1 vs 2
- `analytics_charts.png` — SVG analytics dashboard

---

## Challenges Faced

- **Windows path encoding** issues when handling large candidate profile JSONL files at scale
- **Bias removal precision** — deciding where to draw the line between de-biasing and losing signal (e.g. job titles containing pronouns)
- **Score calibration** — ensuring the multi-module formula produces monotonically decreasing scores without over-indexing on any single dimension
- **Explainability vs performance** — generating CoT summaries for 100 candidates locally without API rate limits

---

## Learnings

- TF-IDF + cosine similarity is surprisingly powerful for candidate-JD semantic matching without requiring LLM inference at the retrieval stage
- Deterministic scoring formulas are far more auditable than black-box LLM ranking — critical for HR compliance
- Glassmorphic CSS design with SVG charts creates premium UX without any external framework dependencies
- Building a full explainability pipeline forces you to understand every weighting decision deeply

---

## Future Improvements

- Integrate a vector database (e.g. FAISS, Chroma) for ANN-based candidate retrieval at 1M+ scale
- Add a LangChain pipeline for structured JD parsing and automated requirement extraction
- Recruiter feedback interface to retrain the scoring weights interactively
- Multi-language resume support (non-English candidate profiles)
- Live GitHub contribution graph integration for FutureFit scoring

---

## Final Note

TalentLens AI demonstrates that fair, explainable, and high-performance candidate ranking doesn't require expensive GPU infrastructure or closed LLM APIs — it can be built with clean Python, deterministic scoring logic, and a thoughtful de-biasing framework. Every ranking decision is fully traceable, making it audit-ready for real-world HR compliance requirements.

**Project Repository:** https://github.com/pravalika2307/talenteval-AI
