import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCompensation(amount: number | undefined | null, roleType?: string): string {
  if (amount === undefined || amount === null) return 'N/A';
  if (amount === 0) return 'Prefer not to say';

  const formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  });

  const formattedAmount = formatter.format(amount);

  if (roleType === 'INTERNSHIP' || roleType === 'SUMMER_INTERNSHIP') {
    return `${formattedAmount} / month`;
  }

  return `${formattedAmount} LPA`;
}

/**
 * Average CTC in LPA, normalising internship stipends (x12/100000).
 * Returns null (not 0) when there's no data, so callers can tell "no data"
 * apart from a real zero CTC. This math was copy-pasted in three places.
 */
export function averageCTC(
  experiences: Array<{ ctc?: number; roleType?: string }>
): number | null {
  let total = 0;
  let n = 0;
  for (const e of experiences) {
    const ctc = e.ctc ?? 0;
    if (ctc > 0) {
      total +=
        e.roleType === 'INTERNSHIP' || e.roleType === 'SUMMER_INTERNSHIP'
          ? (ctc * 12) / 100000
          : ctc;
      n++;
    }
  }
  return n > 0 ? total / n : null;
}

/** Share of experiences that ended in an offer, 0-100. */
export function selectionRate(experiences: Array<{ finalVerdict?: string }>): number {
  if (experiences.length === 0) return 0;
  const selected = experiences.filter((e) => e.finalVerdict === 'selected').length;
  return Math.round((selected / experiences.length) * 100);
}

/** Typical number of interview rounds. null when no data. */
export function averageRounds(experiences: Array<{ rounds?: unknown[] }>): number | null {
  const counts = experiences.map((e) => e.rounds?.length ?? 0).filter((n) => n > 0);
  if (counts.length === 0) return null;
  return counts.reduce((a, b) => a + b, 0) / counts.length;
}

/**
 * Update query params in place, without a navigation or a server round trip
 * (Next's router picks up history.replaceState). Client-only.
 */
export function replaceSearchParams(updates: Record<string, string | null | undefined>) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(updates)) {
        if (value) url.searchParams.set(key, value);
        else url.searchParams.delete(key);
    }
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
}
