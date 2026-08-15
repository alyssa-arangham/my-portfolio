/**
 * ABOUT — content derivations
 * -----------------------------------------------------------------------------
 * Nothing in this file is a new factual claim. Everything is either
 *   (a) read straight out of `@/content/resume`, or
 *   (b) connective framing prose that characterises a fact already there.
 *
 * Derivations live here rather than inline in the components so that the page
 * has exactly one place where "what the resume says" becomes "what the page
 * shows" — and so an edit to resume.ts flows through without touching JSX.
 */

import {
  dashboardStats,
  education,
  experience,
  headlineStats,
  identity,
  liveKeywords,
  projects,
  skillCategories,
  toolingSkills,
  totalSkillCount,
  type Metric,
} from "@/content/resume";

/* -------------------------------------------------------------------------- */
/*  NARRATIVE                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * The professional summary, split at sentence boundaries.
 *
 * Split rather than retyped as three separate strings: resume.ts stays the
 * single source of truth, and the page gets three readable blocks instead of
 * one wall of text.
 */
export const summaryBlocks: string[] = identity.summary
  .split(/(?<=\.)\s+(?=[A-Z])/)
  .map((block) => block.trim())
  .filter(Boolean);

/**
 * `LiveCopy` matches phrases case-sensitively, and the summary writes several
 * of these ideas mid-sentence in lower case. Adding the casings the prose
 * actually uses is a presentation fix, not extra content — every phrase here
 * is either a `liveKeyword` or a term already present in the summary.
 */
export const aboutPhrases: readonly string[] = [
  ...liveKeywords,
  "machine learning",
  "generative AI",
  "data engineering",
  "predictive modeling",
];

/**
 * Glosses are definitions of the terms, not claims about Alisha — the one
 * exception being "Research", which quotes the cadence recorded in
 * `ongoingPractice`.
 */
export const aboutGlossary: Record<string, string> = {
  "Data Scientist":
    "The whole loop: frame the question, build the model, ship it, and keep it honest in production.",
  "Machine Learning":
    "Systems that infer the rule from the data instead of being handed the rule.",
  "machine learning":
    "Systems that infer the rule from the data instead of being handed the rule.",
  "Generative AI":
    "Models that produce language rather than scores — useful only once they are grounded and evaluable.",
  "generative AI":
    "Models that produce language rather than scores — useful only once they are grounded and evaluable.",
  "Large Language Models":
    "Transformer models trained on broad text corpora, then adapted to a specific job.",
  NLP: "Natural Language Processing — turning unstructured text into structured signal.",
  MLOps:
    "The engineering that keeps a trained model alive: pipelines, tracking, deployment, retraining.",
  "Production Systems":
    "Code that runs on a schedule, is monitored, and has people downstream depending on its output.",
  "Production ML":
    "A model with an owner, a retraining path, and an alert when it drifts.",
  Research: "Reading, reproducing, testing — one paper implemented end-to-end each quarter.",
  "data engineering":
    "The pipelines that make hundreds of millions of rows queryable, correct, and on time.",
  "predictive modeling":
    "Estimating an outcome before it happens — then measuring how close the estimate got.",
};

/* -------------------------------------------------------------------------- */
/*  CURRENT STANDING — derived from the job flagged `current`                 */
/* -------------------------------------------------------------------------- */

const activeJob = experience.find((job) => job.current) ?? experience[0];
const activeRole = activeJob.roles[0];

/** Powers the identity card's status line. Never hardcoded. */
export const currentStanding = {
  /** "Currently" only if the resume actually flags a live role. */
  verb: activeJob.current ? "Currently" : "Most recently",
  role: activeRole.title,
  company: activeJob.company,
  domain: activeJob.domain,
  period: activeJob.period,
  live: activeJob.current,
};

/** Initials for the generative avatar's monogram. */
export const initials = `${identity.firstName.charAt(0)}${identity.lastName.charAt(0)}`;

/* -------------------------------------------------------------------------- */
/*  TIMELINE MILESTONES — education + experience, oldest first                */
/* -------------------------------------------------------------------------- */

export type Milestone = {
  id: string;
  kind: "education" | "work";
  year: string;
  /** Company or institution. */
  headline: string;
  /** One-line characterisation: `chapter` for jobs, the credential for study. */
  chapter: string;
  /** Domain for jobs; a fixed label for education. */
  context: string;
  location: string;
  period: string;
  roles: { title: string; period: string }[];
  stack: string[];
  current: boolean;
};

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** First four-digit year in a period string — "May 2018 — Aug. 2022" → "2018". */
const yearOf = (value: string) => value.match(/\d{4}/)?.[0] ?? "";

/**
 * The story reads forwards, so both source arrays (which are newest-first) are
 * reversed. Education opens the arc; the current role closes it.
 */
export const milestones: Milestone[] = [
  ...[...education].reverse().map<Milestone>((entry) => ({
    id: `edu-${slug(entry.institution)}`,
    kind: "education",
    year: yearOf(entry.period),
    headline: entry.institution,
    chapter: entry.credential,
    context: "Education",
    location: entry.location,
    period: entry.period,
    roles: [],
    stack: [],
    current: false,
  })),
  ...[...experience].reverse().map<Milestone>((job) => ({
    id: job.id,
    kind: "work",
    year: yearOf(job.start),
    headline: job.company,
    chapter: job.chapter,
    context: job.domain,
    location: job.location,
    period: job.period,
    roles: job.roles.map((role) => ({ title: role.title, period: role.period })),
    stack: job.stack,
    current: job.current,
  })),
];

/* -------------------------------------------------------------------------- */
/*  THE NUMBERS BEHIND THE STORY                                              */
/* -------------------------------------------------------------------------- */

const fromDashboard = (label: string) =>
  dashboardStats.find((metric) => metric.label === label);

/** The four résumé headline figures — the primary row of tiles. */
export const headlineNumbers: Metric[] = headlineStats;

/**
 * Four supporting figures, shown as a secondary ledger.
 *
 * The first two are counts taken from the site's own data, and their labels say
 * exactly what is being counted — `totalSkillCount` is the size of the skills
 * taxonomy, `projects.length` is the number of case studies written up. Neither
 * stands in for a "models built" figure the resume does not contain. The last
 * two are lifted unchanged from the wider dashboard.
 */
export const supportingNumbers: Metric[] = [
  {
    value: totalSkillCount,
    label: "Technologies in the working toolkit",
    detail: `Across ${skillCategories.length} skill domains plus ${toolingSkills.label.toLowerCase()}`,
  },
  {
    value: projects.length,
    label: "Systems built and written up end to end",
    detail: "Counted from the case studies on this site",
  },
  ...[fromDashboard("Manual tagging cut"), fromDashboard("LeetCode problems")].filter(
    (metric): metric is Metric => Boolean(metric)
  ),
];

/** Both rows in reading order. */
export const storyNumbers: Metric[] = [...headlineNumbers, ...supportingNumbers];

/* -------------------------------------------------------------------------- */
/*  HOW I WORK — principles, each with its receipt                            */
/* -------------------------------------------------------------------------- */

export type Principle = {
  id: string;
  index: string;
  title: string;
  /** Connective prose — a characterisation, not a claim. */
  framing: string;
  /** Verbatim resume text. The receipt. */
  evidence: string;
  /** Where the receipt comes from. */
  source: string;
};

/** Pulls a verbatim bullet (and its attribution) out of the experience tree. */
function fromRole(jobId: string, roleIndex: number, bulletIndex: number) {
  const job = experience.find((entry) => entry.id === jobId);
  const role = job?.roles[roleIndex];
  return {
    evidence: role?.bullets[bulletIndex] ?? "",
    source: job && role ? `${job.company} · ${role.title}` : "",
  };
}

/** Same, for the project case studies. */
function fromProject(projectId: string, bulletIndex: number) {
  const project = projects.find((entry) => entry.id === projectId);
  return {
    evidence: project?.bullets[bulletIndex] ?? "",
    source: project ? `${project.title} · ${project.year}` : "",
  };
}

export const principles: Principle[] = [
  {
    id: "measure",
    index: "01",
    title: "Measure it, or it didn't happen.",
    framing:
      "Fluent output is not correct output. Nothing is called finished until there is a labelled set, a metric that would catch the failure, and a baseline it has to beat.",
    ...fromProject("regulatory-rag", 1),
  },
  {
    id: "explainable",
    index: "02",
    title: "Explainable by default.",
    framing:
      "In regulated work a model nobody can audit is a model nobody can deploy. Interpretability is a constraint set at the design stage, not a report written after the fact.",
    ...fromRole("synechron", 0, 1),
  },
  {
    id: "production",
    index: "03",
    title: "The notebook is not the deliverable.",
    framing:
      "A result that proves a point and a pipeline that runs every night are different artefacts. The work is done when the second one exists — and when retraining it is boring.",
    ...fromRole("numerator", 1, 3),
  },
  {
    id: "team",
    index: "04",
    title: "Raise the floor, not your ceiling.",
    framing:
      "Standards, review, and mentorship compound in a way that individual output cannot. The best version of the work is the version the whole team can reproduce.",
    ...fromRole("numerator", 0, 1),
  },
].filter((principle) => principle.evidence.length > 0);

/* -------------------------------------------------------------------------- */
/*  AMBIENT SKILL CHIPS                                                       */
/* -------------------------------------------------------------------------- */

const taxonomy = new Set<string>([
  ...skillCategories.flatMap((category) => category.skills.map((skill) => skill.name)),
  ...toolingSkills.skills,
]);

/**
 * Ambient chips should read as technologies, not business domains — so the
 * union of the job stacks is intersected with the skills taxonomy. That drops
 * entries like "Credit Risk" while keeping "Airflow".
 */
export const ambientSkills: string[] = Array.from(
  new Set(experience.flatMap((job) => job.stack))
).filter((entry) => taxonomy.has(entry));
