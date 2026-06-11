/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PresetPerson, ScheduleConfig, DayInfo } from "../types";

/**
 * Standardizes a date to local midnight (00:00:00.000) for clean comparison.
 */
export function getMidnight(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

/**
 * Calculates absolute day differences between two dates.
 */
export function getDiffInDays(date1: Date, date2: Date): number {
  const d1 = getMidnight(date1);
  const d2 = getMidnight(date2);
  const diffTime = d1.getTime() - d2.getTime();
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Formats a Date object as YYYY-MM-DD.
 */
export function formatDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Determines who is on duty for a specific date using our rotation configuration.
 * Formula:
 * - If date is before schedule start date: no duty (null)
 * - Let diffDays = days between date and start date
 * - If diffDays % intervalDays != 0: rest day/no duty (null)
 * - Let dutyIndex = Math.floor(diffDays / (intervalDays * consecutiveDays))
 * - activePerson = personnelList[dutyIndex % totalActiveLength]
 */
export function getDutyPersonForDate(date: Date, config: ScheduleConfig): PresetPerson | null {
  const { startDate, intervalDays, consecutiveDays, personnelList } = config;
  if (!personnelList || personnelList.length === 0) return null;

  const start = new Date(startDate);
  if (isNaN(start.getTime())) return null;

  const diffDays = getDiffInDays(date, start);
  if (diffDays < 0) return null;

  // We check if this day falls on the scheduling interval
  // e.g. if intervalDays = 2, shifts are scheduled at days 0, 2, 4, 6... relative to start date.
  // Wait, if consecutiveDays = 3, does each person take 3 shift days? Yes, e.g. Day 0, Day 2, Day 4.
  // So the first person covers the first 3 scheduled shift days.
  // This means the shift days are index-based: k = Math.floor(diffDays / intervalDays)
  // Let's verify:
  if (diffDays % intervalDays !== 0) {
    return null; // This is an alternating rest day
  }

  const k = Math.floor(diffDays / intervalDays);
  const blockIndex = Math.floor(k / consecutiveDays);
  const person = personnelList[blockIndex % personnelList.length];
  return person || null;
}

/**
 * Generates the list of DayInfo items for a full visual calendar page of a specified Year/Month.
 */
export function generateMonthGrid(
  year: number,
  month: number, // 0-11
  config: ScheduleConfig,
  today: Date
): DayInfo[] {
  const todayMidnight = getMidnight(today);
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Number of days in current month
  const totalDays = lastDayOfMonth.getDate();

  // Find day of week of 1st day (0 = Sunday, 1 = Monday, etc.)
  // Let's align calendar to start on Monday or Sunday. A standard high-aesthetic layout starting on Monday is beautiful.
  // Week days: 0 = Mon, 1 = Tue, ..., 6 = Sun
  let firstDayWeekIndex = firstDayOfMonth.getDay(); 
  // Convert Sunday (0) to 6, and Monday-Saturday (1-6) to 0-5
  const startOffset = firstDayWeekIndex === 0 ? 6 : firstDayWeekIndex - 1;

  const days: DayInfo[] = [];

  // 1. Fill leading dates from previous month
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startOffset - 1; i >= 0; i--) {
    const prevDate = new Date(year, month - 1, prevMonthLastDay - i);
    const dateStr = formatDateString(prevDate);
    const isTodayVal = getMidnight(prevDate).getTime() === todayMidnight.getTime();
    const isPassedVal = getMidnight(prevDate).getTime() < todayMidnight.getTime();

    days.push({
      date: prevDate,
      dateString: dateStr,
      isCurrentMonth: false,
      isToday: isTodayVal,
      isPassed: isPassedVal,
      dutyPerson: getDutyPersonForDate(prevDate, config)
    });
  }

  // 2. Fill actual dates of current month
  for (let dayNum = 1; dayNum <= totalDays; dayNum++) {
    const currentDate = new Date(year, month, dayNum);
    const dateStr = formatDateString(currentDate);
    const isTodayVal = getMidnight(currentDate).getTime() === todayMidnight.getTime();
    const isPassedVal = getMidnight(currentDate).getTime() < todayMidnight.getTime();

    days.push({
      date: currentDate,
      dateString: dateStr,
      isCurrentMonth: true,
      isToday: isTodayVal,
      isPassed: isPassedVal,
      dutyPerson: getDutyPersonForDate(currentDate, config)
    });
  }

  // 3. Fill trailing dates for next month of the grid to complete the row structure (multiple of 7 grid cells)
  const remainingCells = (7 - (days.length % 7)) % 7;
  for (let i = 1; i <= remainingCells; i++) {
    const nextDate = new Date(year, month + 1, i);
    const dateStr = formatDateString(nextDate);
    const isTodayVal = getMidnight(nextDate).getTime() === todayMidnight.getTime();
    const isPassedVal = getMidnight(nextDate).getTime() < todayMidnight.getTime();

    days.push({
      date: nextDate,
      dateString: dateStr,
      isCurrentMonth: false,
      isToday: isTodayVal,
      isPassed: isPassedVal,
      dutyPerson: getDutyPersonForDate(nextDate, config)
    });
  }

  // Ensure grid is always either 5 or 6 rows (35 or 42 cells) to avoid layout hopping
  while (days.length < 42) {
    const lastDayInGrid = days[days.length - 1].date;
    const nextDate = new Date(lastDayInGrid.getFullYear(), lastDayInGrid.getMonth(), lastDayInGrid.getDate() + 1);
    const dateStr = formatDateString(nextDate);
    const isTodayVal = getMidnight(nextDate).getTime() === todayMidnight.getTime();
    const isPassedVal = getMidnight(nextDate).getTime() < todayMidnight.getTime();

    days.push({
      date: nextDate,
      dateString: dateStr,
      isCurrentMonth: false,
      isToday: isTodayVal,
      isPassed: isPassedVal,
      dutyPerson: getDutyPersonForDate(nextDate, config)
    });
  }

  return days;
}

/**
 * Standard preset colors for duty personnel cards that look aesthetic and minimal
 */
export const PRESET_COLORS = [
  { text: "text-emerald-800 dark:text-emerald-200", bg: "bg-emerald-100 dark:bg-emerald-950/40", border: "border-emerald-300 dark:border-emerald-900/50", accent: "bg-emerald-600" },
  { text: "text-amber-800 dark:text-amber-200", bg: "bg-amber-100 dark:bg-amber-950/40", border: "border-amber-300 dark:border-amber-900/50", accent: "bg-amber-600" },
  { text: "text-sky-800 dark:text-sky-200", bg: "bg-sky-100 dark:bg-sky-950/40", border: "border-sky-300 dark:border-sky-900/50", accent: "bg-sky-600" },
  { text: "text-violet-800 dark:text-violet-200", bg: "bg-violet-100 dark:bg-violet-950/40", border: "border-violet-300 dark:border-violet-900/50", accent: "bg-violet-600" },
  { text: "text-rose-800 dark:text-rose-200", bg: "bg-rose-100 dark:bg-rose-950/40", border: "border-rose-300 dark:border-rose-900/50", accent: "bg-rose-600" },
  { text: "text-teal-800 dark:text-teal-200", bg: "bg-teal-100 dark:bg-teal-950/40", border: "border-teal-300 dark:border-teal-900/50", accent: "bg-teal-600" },
  { text: "text-indigo-800 dark:text-indigo-200", bg: "bg-indigo-100 dark:bg-indigo-950/40", border: "border-indigo-300 dark:border-indigo-900/50", accent: "bg-indigo-600" },
  { text: "text-purple-800 dark:text-purple-200", bg: "bg-purple-100 dark:bg-purple-950/40", border: "border-purple-300 dark:border-purple-900/50", accent: "bg-purple-600" },
];
