/**
 * Hover expansions for the phrases in `liveKeywords`.
 *
 * Each one is an honest restatement of something already in the résumé — the
 * gloss explains what the phrase means *in Alisha's work*, and never adds a
 * capability she hasn't shipped.
 */
export const KEYWORD_GLOSSARY: Record<string, string> = {
  "Data Scientist":
    "Framing the problem, building the model, and owning it once it is in production.",
  "Machine Learning":
    "Gradient boosting, forecasting and uplift models trained on real behavioural data — 100M+ purchase records.",
  "Generative AI":
    "LLM systems with retrieval, span-level citations and an evaluation harness. Measured, not demoed.",
  "Large Language Models":
    "Pretrained from scratch at 110M parameters; served quantized at 8B under a latency budget.",
  NLP: "Natural Language Processing — turning unstructured language into structured, queryable signal.",
  MLOps:
    "MLflow, Airflow, Docker, CI/CD: the difference between a notebook and a system.",
  "Production Systems":
    "Scheduled, monitored, alert-driven — and accountable when they break.",
  "Production ML":
    "Spark and Databricks pipelines with tracked experiments and retraining measured in hours, not days.",
  Research:
    "One ML paper reproduced end-to-end every quarter — interpretability, conformal prediction, causal inference.",
};
