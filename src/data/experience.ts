export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string; // e.g. "07/2023" (MM/YYYY)
  endDate: string;   // e.g. "Present" or "11/2023" (MM/YYYY)
  dateRangeText?: string;
  description: string;
}

export const experiences: ExperienceItem[] = [
  {
    id: 'exp-1',
    role: 'Senior Flutter Developer',
    company: 'Artifitia Solutions LLP',
    location: 'Calicut, Kerala',
    startDate: '04/2026',
    endDate: 'Present',
    dateRangeText: '04/2026 - Present',
    description: 'Promoted to Senior role for taking ownership of architecture and development practices. Led frontend development of Simodi Gold (trading & bullion e-commerce launched at Burj Khalifa, Dubai) and delivered native security hardening ahead of cybersecurity audit. Leading architecture decisions, code reviews, and reusable component standards.'
  },
  {
    id: 'exp-2',
    role: 'Flutter Developer',
    company: 'Artifitia Solutions LLP',
    location: 'Calicut, Kerala',
    startDate: '04/2025',
    endDate: '04/2026',
    dateRangeText: '04/2025 - 04/2026',
    description: 'Shipped and maintained 50+ mobile applications spanning bullion rate tracking, e-commerce, and trading. Refactored legacy codebases, integrated real-time WebSocket and Firebase services, and introduced reusable Flutter widgets across projects.'
  },
  {
    id: 'exp-3',
    role: 'Software Developer (Freelance)',
    company: 'Freelance',
    location: 'Malappuram, Kerala',
    startDate: '11/2024',
    endDate: '04/2025',
    dateRangeText: '11/2024 - 04/2025',
    description: 'Built DB-BillMate, a custom offline billing application for DB Stores. Implemented invoice generation, inventory management, and sales tracking with Flutter, Riverpod, and SQLite.'
  },
  {
    id: 'exp-4',
    role: 'Flutter Developer',
    company: 'Screl Info Pvt. Ltd.',
    location: 'Kerala',
    startDate: '11/2023',
    endDate: '11/2024',
    dateRangeText: '11/2023 - 11/2024',
    description: 'Designed and developed cross-platform applications for Android, iOS, web, and desktop, increasing downloads by 40% and user retention by 15% through effective UI/UX and performance optimization.'
  },
  {
    id: 'exp-5',
    role: 'Flutter Developer Intern',
    company: 'Ralfiz Technologies',
    location: 'Kerala',
    startDate: '07/2023',
    endDate: '11/2023',
    dateRangeText: '07/2023 - 11/2023',
    description: 'Delivered client-facing Flutter features across the full development lifecycle, participating in sprint planning, code reviews, and foundational architecture.'
  }
];

/**
 * Parses date in MM/YYYY (or standard date string) into a UTC timestamp (ms).
 * For "Present" / "Current" / "Now", uses today's actual UTC date so elapsed
 * days in the current month are accurately included.
 */
function parseDateStringToTimestamp(dateStr: string): number {
  const trimmed = dateStr.trim().toLowerCase();
  const now = new Date();

  if (!trimmed || trimmed === 'present' || trimmed === 'current' || trimmed === 'now') {
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }

  // Expect MM/YYYY or M/YYYY
  const parts = trimmed.split('/');
  if (parts.length === 2) {
    const month = parseInt(parts[0], 10) - 1; // 0-indexed
    const year = parseInt(parts[1], 10);
    if (!isNaN(month) && !isNaN(year)) {
      return Date.UTC(year, month, 1);
    }
  }

  // Fallback to Date.parse
  const parsed = new Date(dateStr);
  if (!isNaN(parsed.getTime())) {
    return Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  }

  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export interface ExperienceStats {
  totalMonths: number;
  yearsNum: number;
  yearsFormatted: string;      // e.g. "3.4+"
  wholeYearsFormatted: string; // e.g. "3+"
  yearsText: string;           // e.g. "3+ years"
  detailedText: string;        // e.g. "3 years, 4 months"
}

/**
 * Automatically extracts date intervals from all experience entries,
 * merges overlapping periods, and calculates exact years and months.
 */
export function calculateExperienceStats(items: ExperienceItem[] = experiences): ExperienceStats {
  if (!items || items.length === 0) {
    return {
      totalMonths: 0,
      yearsNum: 0,
      yearsFormatted: '0+',
      wholeYearsFormatted: '0+',
      yearsText: '0 years',
      detailedText: '0 months'
    };
  }

  const intervals: Array<[number, number]> = [];

  items.forEach(item => {
    let startStr = item.startDate;
    let endStr = item.endDate;

    // If dateRangeText is provided and start/end are not set
    if ((!startStr || !endStr) && item.dateRangeText) {
      const parts = item.dateRangeText.split('-');
      if (parts.length === 2) {
        startStr = parts[0].trim();
        endStr = parts[1].trim();
      }
    }

    const startTs = parseDateStringToTimestamp(startStr);
    const endTs = parseDateStringToTimestamp(endStr);

    intervals.push([Math.min(startTs, endTs), Math.max(startTs, endTs)]);
  });

  // Sort and merge overlapping/adjacent intervals so overlaps are never double-counted
  intervals.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const [start, end] of intervals) {
    if (merged.length === 0 || start > merged[merged.length - 1][1]) {
      merged.push([start, end]);
    } else {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], end);
    }
  }

  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const DAYS_PER_YEAR = 365.2425;
  const DAYS_PER_MONTH = DAYS_PER_YEAR / 12;

  const totalDays = merged.reduce((sum, [start, end]) => sum + (end - start) / MS_PER_DAY, 0);
  const exactYears = totalDays / DAYS_PER_YEAR;
  const totalMonths = Math.floor(totalDays / DAYS_PER_MONTH);

  const flooredOneDecimal = Math.floor(exactYears * 10) / 10;
  const wholeYears = Math.floor(exactYears);
  const remainingMonths = totalMonths % 12;

  const yearsFormatted = `${flooredOneDecimal.toFixed(1)}+`;
  const wholeYearsFormatted = `${wholeYears}+`;
  const yearsText = `${wholeYears}+ years`;
  const detailedText = remainingMonths > 0
    ? `${wholeYears} years, ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}`
    : `${wholeYears} years`;

  return {
    totalMonths,
    yearsNum: exactYears,
    yearsFormatted,
    wholeYearsFormatted,
    yearsText,
    detailedText
  };
}
