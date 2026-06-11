/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PresetPerson {
  id: string;
  name: string; // The surname or full name on duty
  color: string; // Tailwind border/bg color class identifier
}

export interface ScheduleConfig {
  startDate: string; // YYYY-MM-DD
  intervalDays: number; // 每次排班间隔几天 (Duty frequency, e.g. every 1 day, every 2 days...)
  consecutiveDays: number; // 每个人连值几天 (Consecutive duty length, e.g. 1 day, 2 days...)
  personnelList: PresetPerson[];
}

export interface DayInfo {
  date: Date;
  dateString: string; // YYYY-MM-DD
  isCurrentMonth: boolean;
  isToday: boolean;
  isPassed: boolean; // 当月已经过去的时间 (relative to today)
  dutyPerson: PresetPerson | null; // Asssigned duty person for this day (if any)
}

export interface MonthGrid {
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  days: DayInfo[];
}
