import { experience, type Job, type Metric } from "@/content/resume";

/**
 * Everything the Experience page states about the career *as a whole* is
 * computed here from `experience` rather than typed by hand — so the summary
 * band can never drift out of sync with the timeline underneath it.
 */

/** "YYYY-MM" → absolute month index. Non-dates ("Present") return null. */
function monthIndex(value: string): number | null {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 12 + (Number(match[2]) - 1);
}

/** Resolved once per render pass; floored to whole years downstream, so a
 *  month rollover between SSR and hydration can never change what is shown. */
function currentMonthIndex(): number {
  const now = new Date();
  return now.getFullYear() * 12 + now.getMonth();
}

/**
 * Inclusive month count — "Oct. 2021 — Jan. 2022" reads as four months, which
 * is the convention the resume itself uses.
 */
export function tenureMonths(job: Job): number {
  const start = monthIndex(job.start);
  if (start === null) return 0;
  const end = monthIndex(job.end) ?? currentMonthIndex();
  return Math.max(0, end - start + 1);
}

const totalTenureMonths = experience.reduce((sum, job) => sum + tenureMonths(job), 0);

/** Floored, then rendered with a "+" — never rounded up. */
export const totalTenureYears = Math.floor(totalTenureMonths / 12);

export const companyCount = experience.length;
export const domainCount = new Set(experience.map((job) => job.domain)).size;
export const rolePostingCount = experience.reduce((n, job) => n + job.roles.length, 0);

const earliestStart = Math.min(
  ...experience.map((job) => monthIndex(job.start) ?? Number.POSITIVE_INFINITY)
);
export const careerStartYear = Math.floor(earliestStart / 12);

/** "Singapore → Noida → Vadodara → Bengaluru" — oldest posting first. */
export const cityPath = [...experience]
  .reverse()
  .map((job) => job.location.split(",")[0].trim())
  .join(" → ");

export type TrajectoryStep = {
  key: string;
  title: string;
  company: string;
  period: string;
};

/** Every role posting, oldest first — the literal shape of the trajectory. */
export const trajectory: TrajectoryStep[] = experience
  .flatMap((job) =>
    job.roles.map((role) => ({
      key: `${job.id}-${role.start}`,
      title: role.title,
      company: job.company,
      period: role.period,
      sort: monthIndex(role.start) ?? 0,
    }))
  )
  .sort((a, b) => a.sort - b.sort)
  .map(({ key, title, company, period }) => ({ key, title, company, period }));

/**
 * The summary band's four figures. Labels stay literal about what is being
 * counted — "logged tenure", "role postings" — because the honest number and
 * the flattering number are not always the same one.
 */
export const careerSummary: Metric[] = [
  {
    value: totalTenureYears,
    suffix: "+",
    label: "Years of logged tenure",
    detail: `Summed across every posting, ${careerStartYear} → present`,
  },
  {
    value: companyCount,
    label: "Companies",
    detail: cityPath,
  },
  {
    value: domainCount,
    label: "Industry domains",
    detail: "One distinct domain per company",
  },
  {
    value: rolePostingCount,
    label: "Role postings held",
    detail: "Including one internal promotion",
  },
];
