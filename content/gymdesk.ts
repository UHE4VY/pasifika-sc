/**
 * Gymdesk booking for Pasifika Strength & Conditioning.
 *
 * Public booking: https://pasifika-strength-conditioning.gymdesk.com/book
 * Sign-up (waiver + register): https://pasifika-strength-conditioning.gymdesk.com/signup
 *
 * Gymdesk sends X-Frame-Options: SAMEORIGIN, so /book cannot be iframed.
 * Parents sign the training waiver on /waiver, choose a class on /schedule,
 * then pay on Square. After payment the site creates a free Gymdesk booking
 * so parents are not charged again. High School is no longer open for booking.
 */
export type GymdeskClassId = "middle-school" | "high-school" | "psc-starters";
export type GymdeskPlan = "drop-in" | "monthly";

export const GYMDESK = {
  origin: "https://pasifika-strength-conditioning.gymdesk.com",
  bookingUrl: "https://pasifika-strength-conditioning.gymdesk.com/book",
  signupUrl: "https://pasifika-strength-conditioning.gymdesk.com/signup",
  loginUrl: "https://pasifika-strength-conditioning.gymdesk.com",
  gymId: "23528",
  bookingFormId: "49602",
  dropInPrice: 45,
  monthlyPrice: 150,
  monthlySessionCount: 4,
  series: {
    startDate: "2026-09-06",
    endDate: "2026-12-06",
    sundayCount: 14,
    /** Synced from Gymdesk cancel_dates on both class series. */
    cancelledDates: ["2026-11-01", "2026-11-29"] as const,
  },
  schedules: {
    "middle-school": {
      scheduleId: "36061",
      sessionId: "1774027",
      dropInPricingId: "294487",
      title: "PSC Elite",
      audience: "Coed",
      startTime: "4:00 PM",
      endTime: "5:30 PM",
      dropInOption: "Standard Drop-In",
      monthlyOption: null as string | null,
    },
    "high-school": {
      scheduleId: "",
      sessionId: "",
      dropInPricingId: "",
      title: "High School",
      audience: "Girls only",
      startTime: "5:30 PM",
      endTime: "7:00 PM",
      dropInOption: "Drop-In Rate",
      monthlyOption: "Monthly Commitment Rate",
    },
    "psc-starters": {
      scheduleId: "",
      sessionId: "1905749",
      dropInPricingId: "378559",
      title: "PSC Starters",
      audience: "Developing athletes",
      startTime: "7:30 PM",
      endTime: "9:00 PM",
      dropInOption: "4-week trial",
      monthlyOption: null as string | null,
    },
  },
  starters: {
    dates: ["2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14"] as const,
    /** Signup is open before this Pacific date, through November 23. */
    signupDeadline: "2026-11-24",
    priceCents: 18000,
    siblingPriceCents: 15300,
    /** Square Catalog item variation “PSC Starters / Regular”, $180. */
    squareVariationId: "XJ3Z7L7RCZ37NKJE56BQIYOO",
  },
} as const;

function parseDateKey(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getGymdeskClassDates(options?: { includeCancelled?: boolean }) {
  const start = parseDateKey(GYMDESK.series.startDate);
  const cancelled = new Set<string>(GYMDESK.series.cancelledDates);
  const dates: string[] = [];

  for (let index = 0; index < GYMDESK.series.sundayCount; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index * 7);
    const dateKey = toDateKey(date);

    if (!options?.includeCancelled && cancelled.has(dateKey)) continue;
    dates.push(dateKey);
  }

  return dates;
}

/** Calendar date in Pacific time, as YYYY-MM-DD. */
export function getPacificTodayKey(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function getUpcomingGymdeskClassDates(now = new Date()) {
  const today = getPacificTodayKey(now);
  return getGymdeskClassDates().filter((dateKey) => dateKey >= today);
}

export function getGymdeskDatesForMonth(
  month: number,
  options?: { includeCancelled?: boolean }
) {
  return getGymdeskClassDates(options).filter((dateKey) => {
    const date = parseDateKey(dateKey);
    return date.getMonth() + 1 === month;
  });
}

export function isStartersSignupOpen(now = new Date()) {
  return getPacificTodayKey(now) < GYMDESK.starters.signupDeadline;
}

export function getUpcomingGymdeskDatesForMonth(month: number, now = new Date()) {
  return getUpcomingGymdeskClassDates(now).filter((dateKey) => {
    const date = parseDateKey(dateKey);
    return date.getMonth() + 1 === month;
  });
}

export function getGymdeskBookUrl(options?: {
  classId?: GymdeskClassId;
  date?: string;
}) {
  const url = new URL(GYMDESK.bookingUrl);
  const schedule = options?.classId
    ? GYMDESK.schedules[options.classId]
    : undefined;

  if (schedule?.scheduleId) {
    url.searchParams.set("schedule", schedule.scheduleId);
  }

  if (options?.date) {
    url.searchParams.set("date", options.date);
  }

  return url.toString();
}

