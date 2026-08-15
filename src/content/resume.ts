/**
 * SINGLE SOURCE OF TRUTH
 * -----------------------------------------------------------------------------
 * Every fact on this site is transcribed from `resume.tex`. Nothing here is
 * invented. Where the site needs framing the resume does not literally contain
 * (e.g. a project's `problem` statement), the text is a re-articulation of the
 * resume's own bullets — never a new claim.
 *
 * Two resolved conflicts from the source LaTeX, confirmed by Alisha:
 *   - Team size is 8 (the summary's figure), not the 5 in the Numerator bullet.
 *   - GitHub handle is `alyssa-arangham` (the displayed text), not the href.
 */

export type Social = {
  label: string;
  href: string;
  handle: string;
  icon: "mail" | "linkedin" | "github" | "phone";
};

export const identity = {
  name: "Alisha Arangham",
  firstName: "Alisha",
  lastName: "Arangham",
  role: "Data Scientist",
  tagline: "Machine Learning, NLP & Production ML at Scale",
  headline: "Data Scientist — Machine Learning, NLP & Production ML at Scale",
  location: "Bengaluru, Karnataka, India",
  email: "alyssa.arangham@gmail.com",
  phone: "+91-6355547657",
  phoneHref: "tel:+916355547657",
  linkedin: "https://www.linkedin.com/in/alisha-arangham/",
  github: "https://github.com/alyssa-arangham",
  /** Short value proposition, distilled from the professional summary. */
  valueProp:
    "I take ambiguous problems from framing to production — and prove the impact in numbers.",
  summary:
    "Data Scientist with 4+ years across consumer intelligence and financial services, spanning data engineering, large-scale machine learning, and generative AI. Promoted to lead an 8-person data science team, owning delivery and mentorship across concurrent client workstreams. Combines a hands-on pipeline-engineering foundation with depth in predictive modeling, NLP, and experimentation — taking ambiguous problems from framing to production and proving impact in numbers.",
} as const;

export const socials: Social[] = [
  {
    label: "Email",
    href: `mailto:${identity.email}`,
    handle: identity.email,
    icon: "mail",
  },
  {
    label: "LinkedIn",
    href: identity.linkedin,
    handle: "linkedin.com/in/alisha-arangham",
    icon: "linkedin",
  },
  {
    label: "GitHub",
    href: identity.github,
    handle: "github.com/alyssa-arangham",
    icon: "github",
  },
  {
    label: "Phone",
    href: identity.phoneHref,
    handle: identity.phone,
    icon: "phone",
  },
];

/* -------------------------------------------------------------------------- */
/*  KEYWORDS — phrases that become interactive/kinetic wherever they appear    */
/* -------------------------------------------------------------------------- */

export const liveKeywords = [
  "Data Scientist",
  "Machine Learning",
  "Generative AI",
  "Large Language Models",
  "NLP",
  "MLOps",
  "Production Systems",
  "Production ML",
  "Research",
] as const;

/* -------------------------------------------------------------------------- */
/*  EXPERIENCE                                                                */
/* -------------------------------------------------------------------------- */

export type Metric = {
  /** The numeric part, parsed for counter animation. */
  value: number;
  /** Rendered prefix, e.g. "~" or "$". */
  prefix?: string;
  /** Rendered suffix, e.g. "%", "M+", "×", "K+". */
  suffix?: string;
  label: string;
  /** Optional "from → to" framing for reduction metrics. */
  detail?: string;
  decimals?: number;
};

export type Role = {
  title: string;
  period: string;
  start: string;
  end: string;
  bullets: string[];
  metrics?: Metric[];
};

export type Job = {
  id: string;
  company: string;
  /** What the company does — context, not a claim about Alisha. */
  domain: string;
  location: string;
  period: string;
  start: string;
  end: string;
  current: boolean;
  /** A single-line characterisation of the chapter, derived from the bullets. */
  chapter: string;
  roles: Role[];
  stack: string[];
};

export const experience: Job[] = [
  {
    id: "synechron",
    company: "Synechron",
    domain: "Financial services technology",
    location: "Bengaluru, Karnataka",
    period: "July 2026 — Present",
    start: "2026-07",
    end: "Present",
    current: true,
    chapter: "ML and generative AI for regulated banking and insurance.",
    stack: ["LLMs", "RAG", "Credit Risk", "Fraud Detection", "Python", "MLOps"],
    roles: [
      {
        title: "Data Scientist",
        period: "July 2026 — Present",
        start: "2026-07",
        end: "Present",
        bullets: [
          "Lead the design and deployment of ML and generative-AI solutions for banking and insurance clients — spanning credit-risk scoring, fraud detection, and LLM-powered document intelligence — from problem framing through production rollout.",
          "Set modeling and evaluation standards across engagements and mentor data scientists, ensuring every solution ships explainable, auditable, and production-ready in a regulated financial-services environment.",
        ],
      },
    ],
  },
  {
    id: "numerator",
    company: "Numerator",
    domain: "Consumer intelligence / CPG & retail analytics",
    location: "Vadodara, Gujarat",
    period: "Oct. 2023 — June 2026",
    start: "2023-10",
    end: "2026-06",
    current: false,
    chapter:
      "Scaled behavioural modeling over hundreds of millions of purchase records — then led the team that did it.",
    stack: [
      "PySpark",
      "Databricks",
      "Airflow",
      "MLflow",
      "spaCy",
      "Hugging Face",
      "Causal Inference",
    ],
    roles: [
      {
        title: "Team Lead, Data Science",
        period: "Jan. 2026 — June 2026",
        start: "2026-01",
        end: "2026-06",
        bullets: [
          "Promoted to lead an 8-person data science team — owning the delivery roadmap, sprint planning, and stakeholder communication across concurrent CPG and retail workstreams, and partnering with product and business leaders to scope and prioritize high-impact initiatives.",
          "Mentored data scientists through code review, model-design guidance, and career development; standardized ML best practices that raised delivery velocity and cut rework across the team.",
        ],
        metrics: [
          { value: 8, suffix: "", label: "Data scientists led" },
        ],
      },
      {
        title: "Data Scientist",
        period: "Oct. 2023 — Dec. 2025",
        start: "2023-10",
        end: "2025-12",
        bullets: [
          "Built and shipped models over 100M+ consumer purchase records to predict brand switching and shopping behavior, lifting forecast accuracy by 18% and directly informing pricing and assortment strategy for CPG clients.",
          "Engineered NLP pipelines (spaCy, Hugging Face Transformers) to classify and normalize product attributes across millions of receipts, cutting manual tagging effort by 65% while improving downstream data quality.",
          "Designed and ran A/B tests and uplift / causal-inference models to quantify promotion and marketing ROI, giving clients a defensible read on campaign spend.",
          "Productionized the full ML lifecycle on Spark/Databricks with Airflow and MLflow, reducing model retraining from ~2 days to under 3 hours and standardizing deployment across the team.",
        ],
        metrics: [
          { value: 100, suffix: "M+", label: "Purchase records modeled" },
          { value: 18, suffix: "%", label: "Forecast accuracy lift" },
          { value: 65, suffix: "%", label: "Manual tagging cut" },
          {
            value: 3,
            suffix: "h",
            label: "Retraining time",
            detail: "down from ~2 days",
          },
        ],
      },
    ],
  },
  {
    id: "genpact",
    company: "Genpact",
    domain: "Professional services / data engineering",
    location: "Noida, Uttar Pradesh",
    period: "Sep. 2022 — Sep. 2023",
    start: "2022-09",
    end: "2023-09",
    current: false,
    chapter:
      "The pipeline-engineering foundation everything else is built on.",
    stack: ["Python", "SQL", "PySpark", "Airflow", "ETL/ELT", "Data Modeling"],
    roles: [
      {
        title: "Data Engineer",
        period: "Sep. 2022 — Sep. 2023",
        start: "2022-09",
        end: "2023-09",
        bullets: [
          "Designed and maintained production ETL/ELT pipelines in Python, SQL, and PySpark, consolidating fragmented source systems into analytics-ready warehouse tables used by reporting and data science teams.",
          "Tuned long-running SQL and Spark workloads — partitioning, query rewrites, and incremental loads — cutting batch runtimes and reducing warehouse compute cost.",
          "Automated recurring data workflows with Airflow, replacing manual refreshes with monitored, alert-driven schedules and improving data-availability SLAs.",
          "Partnered with analysts and business stakeholders to define data-quality checks and validation rules, catching upstream issues before they reached client-facing reports.",
        ],
      },
    ],
  },
  {
    id: "lynx",
    company: "Lynx Analytics",
    domain: "Customer analytics for telecom & banking",
    location: "Singapore",
    period: "Oct. 2021 — Jan. 2022",
    start: "2021-10",
    end: "2022-01",
    current: false,
    chapter: "Where the modeling instinct started.",
    stack: ["Python", "Churn Prediction", "Segmentation", "Feature Engineering"],
    roles: [
      {
        title: "Data Science Intern",
        period: "Oct. 2021 — Jan. 2022",
        start: "2021-10",
        end: "2022-01",
        bullets: [
          "Ran exploratory analysis and feature engineering on customer-analytics datasets for telecom and banking clients.",
          "Built and validated churn-prediction and customer-segmentation models that fed directly into client deliverables.",
        ],
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  SKILLS — regrouped from the resume's six lines into eight domains.        */
/*  No skill appears here that is absent from resume.tex.                      */
/* -------------------------------------------------------------------------- */

export type SkillNode = {
  name: string;
  /** Related node names — drives the constellation's edges. */
  links?: string[];
};

export type SkillCategory = {
  id: string;
  label: string;
  blurb: string;
  accent: "violet" | "fuchsia" | "indigo" | "cyan" | "amber" | "rose" | "emerald" | "sky";
  skills: SkillNode[];
};

export const skillCategories: SkillCategory[] = [
  {
    id: "programming",
    label: "Programming",
    blurb: "The languages the work is written in.",
    accent: "violet",
    skills: [
      { name: "Python", links: ["PyTorch", "Pandas", "Scikit-learn", "spaCy"] },
      { name: "SQL", links: ["PostgreSQL", "Snowflake", "BigQuery", "Redshift"] },
      { name: "R" },
      { name: "Scala", links: ["Spark (PySpark)"] },
      { name: "Bash", links: ["Docker"] },
    ],
  },
  {
    id: "machine-learning",
    label: "Machine Learning",
    blurb: "Predictive modeling, experimentation, and causal reasoning.",
    accent: "fuchsia",
    skills: [
      { name: "Scikit-learn", links: ["Python", "Feature Engineering"] },
      { name: "XGBoost", links: ["Scikit-learn"] },
      { name: "LightGBM", links: ["XGBoost"] },
      { name: "Statistical Modeling" },
      { name: "Time-Series Forecasting", links: ["Statistical Modeling"] },
      { name: "A/B Testing", links: ["Hypothesis Testing"] },
      { name: "Hypothesis Testing" },
      { name: "Causal Inference", links: ["A/B Testing"] },
      { name: "Feature Engineering" },
    ],
  },
  {
    id: "deep-learning",
    label: "Deep Learning",
    blurb: "Neural architectures, trained and profiled from the ground up.",
    accent: "indigo",
    skills: [
      { name: "PyTorch", links: ["Hugging Face Transformers", "Python"] },
      { name: "TensorFlow", links: ["Keras"] },
      { name: "Keras" },
      { name: "OpenCV" },
    ],
  },
  {
    id: "nlp",
    label: "NLP",
    blurb: "Turning unstructured language into structured signal.",
    accent: "sky",
    skills: [
      { name: "Hugging Face Transformers", links: ["PyTorch", "LLMs"] },
      { name: "spaCy", links: ["Python"] },
      { name: "NLTK", links: ["spaCy"] },
    ],
  },
  {
    id: "genai",
    label: "Generative AI",
    blurb: "Grounded, evaluable LLM systems — not demos.",
    accent: "rose",
    skills: [
      { name: "LLMs", links: ["RAG", "Prompt Engineering"] },
      { name: "RAG", links: ["LangChain", "LLMs"] },
      { name: "LangChain", links: ["RAG"] },
      { name: "Prompt Engineering", links: ["LLMs"] },
    ],
  },
  {
    id: "mlops",
    label: "MLOps",
    blurb: "The difference between a notebook and a system.",
    accent: "emerald",
    skills: [
      { name: "MLflow", links: ["Airflow", "CI/CD"] },
      { name: "Airflow", links: ["Spark (PySpark)"] },
      { name: "Docker", links: ["Kubernetes", "CI/CD"] },
      { name: "Kubernetes", links: ["Docker"] },
      { name: "CI/CD", links: ["Git"] },
    ],
  },
  {
    id: "data-engineering",
    label: "Data Engineering",
    blurb: "Moving hundreds of millions of rows, reliably.",
    accent: "cyan",
    skills: [
      { name: "Spark (PySpark)", links: ["Databricks", "Scala"] },
      { name: "Databricks", links: ["Spark (PySpark)", "MLflow"] },
      { name: "Kafka" },
      { name: "ETL/ELT Pipelines", links: ["Airflow", "Data Modeling"] },
      { name: "Data Modeling", links: ["SQL"] },
      { name: "Pandas", links: ["NumPy", "Python"] },
      { name: "NumPy" },
      { name: "Polars", links: ["Pandas"] },
    ],
  },
  {
    id: "cloud",
    label: "Cloud & Databases",
    blurb: "Where the models actually run.",
    accent: "amber",
    skills: [
      { name: "AWS (SageMaker, S3, EC2)", links: ["Docker"] },
      { name: "GCP (BigQuery, Vertex AI)", links: ["SQL"] },
      { name: "Azure ML" },
      { name: "Snowflake", links: ["SQL"] },
      { name: "PostgreSQL", links: ["SQL"] },
      { name: "MongoDB" },
      { name: "Redshift", links: ["SQL"] },
    ],
  },
];

/** Visualization & tooling — kept distinct from the eight core domains. */
export const toolingSkills = {
  id: "tooling",
  label: "Visualization & Tools",
  blurb: "How the work gets communicated and shipped.",
  skills: [
    "Tableau",
    "Power BI",
    "Matplotlib",
    "Seaborn",
    "Plotly",
    "Git",
    "Jupyter",
    "JIRA",
  ],
};

export const totalSkillCount =
  skillCategories.reduce((n, c) => n + c.skills.length, 0) +
  toolingSkills.skills.length;

/* -------------------------------------------------------------------------- */
/*  PROJECTS                                                                  */
/*  `problem` / `approach` / `impact` are re-articulations of the resume's     */
/*  own bullets, split into a case-study shape. `bullets` keeps the verbatim   */
/*  source text.                                                              */
/* -------------------------------------------------------------------------- */

export type ProjectVisual =
  | "retrieval"
  | "attention"
  | "features"
  | "conformal"
  | "uplift";

export type Project = {
  id: string;
  title: string;
  /** One-line positioning, like a paper subtitle. */
  subtitle: string;
  year: string;
  stack: string[];
  /** Drives which bespoke interactive diagram renders on the card. */
  visual: ProjectVisual;
  accent: "violet" | "fuchsia" | "indigo" | "cyan" | "rose";
  problem: string;
  approach: string[];
  impact: Metric[];
  /** Verbatim resume bullets — the audit trail. */
  bullets: string[];
  /** Research-flavoured keywords for the AI Lab page. */
  topics: string[];
};

export const projects: Project[] = [
  {
    id: "regulatory-rag",
    title: "Regulatory RAG Assistant",
    subtitle:
      "Grounded question answering over Indian financial regulation, with span-level citations.",
    year: "2026",
    stack: ["PyTorch", "LangChain", "FAISS", "vLLM", "Llama-3"],
    visual: "retrieval",
    accent: "violet",
    topics: ["Retrieval-Augmented Generation", "Hybrid Search", "LLM Evaluation", "Inference Serving"],
    problem:
      "Answers about RBI and SEBI circulars are only useful if you can trace them back to the exact clause they came from. A naive vector-search baseline produced fluent answers with citations that did not support them.",
    approach: [
      "Hybrid retrieval over 20K+ RBI and SEBI circulars: BM25 lexical search fused with dense embeddings, then cross-encoder reranking.",
      "Span-level citation tracking so every answer points back at the source text it was drawn from.",
      "A hand-labelled 500-question evaluation set with a faithfulness and answer-relevance harness — the system is measured, not demoed.",
      "Serving a quantized 8B model on vLLM with paged attention and token streaming on a single GPU.",
    ],
    impact: [
      { value: 41, suffix: "%", label: "Fewer unsupported citations", detail: "vs. naive vector-search baseline" },
      { value: 20, suffix: "K+", label: "Circulars indexed" },
      { value: 500, suffix: "", label: "Hand-labelled eval questions" },
      { value: 2, prefix: "<", suffix: "s", label: "p95 latency", detail: "single GPU" },
    ],
    bullets: [
      "Built a grounded question-answering system over 20K+ RBI and SEBI circulars using hybrid retrieval (BM25 + dense embeddings with cross-encoder reranking), with span-level citations tracing every answer back to source text.",
      "Hand-labelled a 500-question evaluation set and built a faithfulness/answer-relevance harness, cutting unsupported citations by 41% against a naive vector-search baseline.",
      "Served a quantized 8B model on vLLM with paged attention and streaming, holding p95 latency under 2s on a single GPU.",
    ],
  },
  {
    id: "transformer-first-principles",
    title: "Transformer from First Principles",
    subtitle:
      "A 110M-parameter language model built without a single high-level model library.",
    year: "2025",
    stack: ["PyTorch", "CUDA", "DDP", "Triton"],
    visual: "attention",
    accent: "indigo",
    topics: ["Attention", "Distributed Training", "Kernel Fusion", "Scaling Laws"],
    problem:
      "Using a transformer is not the same as understanding one. The goal was to rebuild the architecture and its training stack from scratch, then verify the result against published scaling behaviour.",
    approach: [
      "Multi-head attention, rotary embeddings, KV-caching, and mixed-precision training implemented from scratch — no high-level model libraries.",
      "Pretrained a 110M-parameter model on 2B tokens.",
      "Scaled to multi-GPU with DDP and gradient accumulation, then profiled the pipeline and fused the attention softmax into a custom Triton kernel.",
      "Controlled ablations on tokenizer vocabulary size, learning-rate schedule, and depth-vs-width.",
    ],
    impact: [
      { value: 110, suffix: "M", label: "Parameters pretrained" },
      { value: 2, suffix: "B", label: "Training tokens" },
      { value: 3.4, suffix: "×", label: "Throughput on 4 GPUs", decimals: 1 },
    ],
    bullets: [
      "Implemented multi-head attention, rotary embeddings, KV-caching, and mixed-precision training from scratch — no high-level model libraries — and pretrained a 110M-parameter model on 2B tokens.",
      "Scaled to multi-GPU with DDP and gradient accumulation, reaching 3.4× throughput on 4 GPUs, and profiled the pipeline to fuse the attention softmax into a custom Triton kernel.",
      "Ran controlled ablations on tokenizer vocabulary size, learning-rate schedule, and depth-vs-width, reproducing published compute-optimal scaling behaviour.",
    ],
  },
  {
    id: "sparse-autoencoder",
    title: "Sparse Autoencoder Interpretability",
    subtitle:
      "Decomposing a 1.4B-parameter model's residual stream into features you can name — and steer.",
    year: "2025",
    stack: ["PyTorch", "TransformerLens", "NNsight"],
    visual: "features",
    accent: "fuchsia",
    topics: ["Mechanistic Interpretability", "Sparse Dictionaries", "Activation Patching", "Feature Steering"],
    problem:
      "A model's residual stream is dense and polysemantic: individual neurons fire for unrelated concepts. The question was whether a sparse dictionary could recover features that are both interpretable and causally real.",
    approach: [
      "Trained a k-sparse autoencoder on residual-stream activations of a 1.4B-parameter model, decomposing a 2048-dimensional space into 16K candidate features.",
      "Scored monosemanticity with automated explanation generation.",
      "Isolated a numerical-comparison circuit and verified it causally through activation patching and path ablation.",
      "Demonstrated targeted behaviour steering by clamping individual features at inference time.",
    ],
    impact: [
      { value: 1.4, suffix: "B", label: "Parameter model probed", decimals: 1 },
      { value: 16, suffix: "K", label: "Candidate features" },
      { value: 2048, suffix: "-d", label: "Residual stream decomposed" },
    ],
    bullets: [
      "Trained a k-sparse autoencoder on residual-stream activations of a 1.4B-parameter model, decomposing a 2048-dimensional space into 16K candidate features and scoring monosemanticity with automated explanation generation.",
      "Isolated a numerical-comparison circuit and verified it causally through activation patching and path ablation, then demonstrated targeted behaviour steering by clamping individual features at inference time.",
      "Documented feature-splitting under dictionary-size scaling, including negative results where reconstruction fidelity improved while interpretability degraded.",
    ],
  },
  {
    id: "conformal-risk",
    title: "Conformal Risk Control for Credit Decisioning",
    subtitle:
      "Replacing point estimates with prediction sets that carry a coverage guarantee.",
    year: "2024",
    stack: ["Python", "PyTorch", "MAPIE"],
    visual: "conformal",
    accent: "cyan",
    topics: ["Conformal Prediction", "Selective Prediction", "Fairness Auditing", "Calibration"],
    problem:
      "A single default probability tells you nothing about how much to trust it. Aggregate calibration metrics can look healthy while specific applicant segments are badly served.",
    approach: [
      "Replaced point-estimate default probabilities with conformal prediction sets giving distribution-free, finite-sample coverage guarantees at 95% — with no assumptions on the underlying score distribution.",
      "Extended to group-conditional (Mondrian) calibration to audit coverage per applicant segment.",
      "Built a selective-prediction layer that abstains on the least-certain decile and routes it to manual underwriting.",
    ],
    impact: [
      { value: 95, suffix: "%", label: "Guaranteed coverage", detail: "distribution-free, finite-sample" },
      { value: 9, suffix: "pt", label: "Hidden coverage gap surfaced", detail: "across applicant segments" },
      { value: 31, suffix: "%", label: "Adverse-decision error cut", detail: "on the retained population" },
    ],
    bullets: [
      "Replaced point-estimate default probabilities with conformal prediction sets, giving distribution-free finite-sample coverage guarantees at 95% with no assumptions on the underlying score distribution.",
      "Extended to group-conditional (Mondrian) calibration, exposing a 9-point coverage gap across applicant segments that aggregate calibration metrics had completely masked.",
      "Built a selective-prediction layer that abstains on the least-certain decile and routes it to manual underwriting, cutting adverse-decision error by 31% on the retained population.",
    ],
  },
  {
    id: "uplift-modeling",
    title: "Uplift Modeling for Promotion Targeting",
    subtitle:
      "Optimising for who is persuadable, not who is likely to convert anyway.",
    year: "2024",
    stack: ["Python", "EconML", "CausalML", "Polars"],
    visual: "uplift",
    accent: "rose",
    topics: ["Causal Inference", "Heterogeneous Treatment Effects", "Qini / AUUC", "Open Source"],
    problem:
      "Propensity-ranked targeting spends budget on customers who would have converted without the promotion. The right objective is incremental conversion, which response accuracy cannot measure.",
    approach: [
      "Benchmarked T-, X-, and DR-learners against causal forests on the 25M-row Criteo uplift corpus.",
      "Evaluated with Qini and AUUC curves rather than raw response accuracy.",
      "Published the notebooks and write-up as an open-source repository.",
    ],
    impact: [
      { value: 22, suffix: "%", label: "More incremental conversions", detail: "vs. propensity-ranked, same budget" },
      { value: 25, suffix: "M", label: "Row evaluation corpus" },
      { value: 4, suffix: "", label: "Estimators benchmarked", detail: "T-, X-, DR-learner, causal forest" },
    ],
    bullets: [
      "Benchmarked T-, X-, and DR-learners against causal forests on the 25M-row Criteo uplift corpus, evaluating with Qini and AUUC curves rather than raw response accuracy.",
      "Best treatment-effect model delivered 22% more incremental conversions than propensity-ranked targeting at identical budget; published the notebooks and write-up as an open-source repository.",
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  RESEARCH / AI LAB                                                         */
/* -------------------------------------------------------------------------- */

export type Practice = {
  id: string;
  label: string;
  value: string;
  detail: string;
};

export const ongoingPractice: Practice[] = [
  {
    id: "kaggle",
    label: "Kaggle",
    value: "Competitions Expert",
    detail: "Top 5% finish, tabular playground series",
  },
  {
    id: "leetcode",
    label: "LeetCode",
    value: "350+ problems",
    detail: "Algorithmic problems solved",
  },
  {
    id: "oss",
    label: "Open Source",
    value: "Hugging Face & scikit-learn",
    detail: "Contributions to both ecosystems",
  },
  {
    id: "papers",
    label: "Paper Implementation",
    value: "One per quarter",
    detail: "An ML paper reproduced end-to-end, every quarter",
  },
];

/**
 * Research interests — each is a topic Alisha has demonstrably worked in,
 * drawn from the project list. No speculative interests.
 */
export type ResearchThread = {
  id: string;
  title: string;
  question: string;
  /** Project ids that constitute evidence for this thread. */
  evidence: string[];
  methods: string[];
};

export const researchThreads: ResearchThread[] = [
  {
    id: "interpretability",
    title: "Mechanistic Interpretability",
    question:
      "Can we decompose a model's internal representations into features that are both human-nameable and causally load-bearing?",
    evidence: ["sparse-autoencoder"],
    methods: ["k-sparse autoencoders", "Activation patching", "Path ablation", "Feature clamping"],
  },
  {
    id: "uncertainty",
    title: "Uncertainty & Trustworthy Decisions",
    question:
      "When a model's output drives a decision about a person, what guarantee comes with it — and does that guarantee hold for every subgroup?",
    evidence: ["conformal-risk"],
    methods: ["Conformal prediction", "Mondrian calibration", "Selective prediction", "Coverage auditing"],
  },
  {
    id: "grounding",
    title: "Grounding & Evaluation of LLM Systems",
    question:
      "How do you prove a generated answer is supported by its sources, rather than merely plausible?",
    evidence: ["regulatory-rag"],
    methods: ["Hybrid retrieval", "Cross-encoder reranking", "Span-level citation", "Faithfulness harnesses"],
  },
  {
    id: "systems",
    title: "Training & Inference Systems",
    question:
      "Where does the time actually go — and what does rebuilding the stack from scratch teach you that using it never will?",
    evidence: ["transformer-first-principles"],
    methods: ["Custom Triton kernels", "DDP & gradient accumulation", "Mixed precision", "KV-caching", "Paged attention"],
  },
  {
    id: "causality",
    title: "Causal Inference at Scale",
    question:
      "How much of an observed lift is the intervention, and how much would have happened anyway?",
    evidence: ["uplift-modeling"],
    methods: ["T-/X-/DR-learners", "Causal forests", "Qini & AUUC", "A/B testing", "Uplift modeling"],
  },
];

/* -------------------------------------------------------------------------- */
/*  EDUCATION                                                                 */
/* -------------------------------------------------------------------------- */

export type Education = {
  institution: string;
  credential: string;
  location: string;
  period: string;
};

export const education: Education[] = [
  {
    institution: "National Institute of Technology, Silchar",
    credential: "B.Tech in Computer Science and Engineering",
    location: "Silchar, Assam",
    period: "May 2018 — Aug. 2022",
  },
  {
    institution: "Mount Carmel School",
    credential: "High School & Higher Secondary",
    location: "Aizawl, Mizoram",
    period: "2018",
  },
];

/* -------------------------------------------------------------------------- */
/*  HEADLINE STATS — used by the counters / achievements dashboard.           */
/*  Every figure below is traceable to a resume line.                         */
/* -------------------------------------------------------------------------- */

export const headlineStats: Metric[] = [
  { value: 4, suffix: "+", label: "Years in data science", detail: "Consumer intelligence & financial services" },
  { value: 100, suffix: "M+", label: "Purchase records modeled", detail: "Brand switching & shopping behaviour" },
  { value: 8, suffix: "", label: "Data scientists led", detail: "Promoted to team lead at Numerator" },
  { value: 18, suffix: "%", label: "Forecast accuracy lift", detail: "Informed CPG pricing & assortment" },
];

export const dashboardStats: Metric[] = [
  ...headlineStats,
  { value: 65, suffix: "%", label: "Manual tagging cut", detail: "NLP attribute normalization over millions of receipts" },
  { value: 41, suffix: "%", label: "Unsupported citations cut", detail: "Regulatory RAG Assistant vs. baseline" },
  { value: 31, suffix: "%", label: "Adverse-decision error cut", detail: "Conformal selective prediction" },
  { value: 22, suffix: "%", label: "More incremental conversions", detail: "Uplift modeling at identical budget" },
  { value: 3.4, suffix: "×", label: "Training throughput", detail: "4-GPU DDP, fused Triton kernel", decimals: 1 },
  { value: 110, suffix: "M", label: "Parameters pretrained", detail: "Transformer built from scratch" },
  { value: 350, suffix: "+", label: "LeetCode problems", detail: "Ongoing algorithmic practice" },
  { value: 5, prefix: "Top ", suffix: "%", label: "Kaggle finish", detail: "Competitions Expert, tabular playground" },
];

/* -------------------------------------------------------------------------- */
/*  NAVIGATION                                                                */
/* -------------------------------------------------------------------------- */

export type NavItem = {
  href: string;
  label: string;
  /** Terminal-style index shown in the nav and command palette. */
  index: string;
  description: string;
};

export const navItems: NavItem[] = [
  { href: "/", label: "Home", index: "00", description: "The opening statement" },
  { href: "/about", label: "About", index: "01", description: "The story, in numbers and years" },
  { href: "/experience", label: "Experience", index: "02", description: "Four chapters, one trajectory" },
  { href: "/skills", label: "Skills", index: "03", description: "The technology constellation" },
  { href: "/projects", label: "Projects", index: "04", description: "Five deep builds, written up" },
  { href: "/research", label: "AI Lab", index: "05", description: "Research threads and open questions" },
  { href: "/contact", label: "Contact", index: "06", description: "Start a conversation" },
];
