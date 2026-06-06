import {
  addDays,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isWeekend,
  parseISO,
  startOfDay,
  startOfWeek,
  endOfWeek,
} from "date-fns"
import { ko } from "date-fns/locale"

import type { Schedule } from "@/lib/types"

const DEPARTMENT_COLORS: Record<string, string> = {
  "경영 기획팀": "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  "영업 1팀": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  "IT 기술팀": "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200",
  "구매/법무팀": "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  "디자인/개발팀": "bg-pink-100 text-pink-800 dark:bg-pink-950 dark:text-pink-200",
  "마케팅팀": "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200",
  "인사 총무팀": "bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200",
  "재무 회계팀": "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
  "개발팀": "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  "전 부서": "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200",
  "영업/마케팅팀": "bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-200",
  "생산/물류팀": "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200",
  "생산/재고팀": "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200",
  "해외 사업팀": "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  나: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200",
  "-": "bg-muted text-muted-foreground",
}

const FALLBACK_COLORS = [
  "bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-950 dark:text-fuchsia-200",
  "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-200",
]

export function parseScheduleDate(schedule: Schedule): Date {
  return parseISO(schedule.date)
}

export function formatKoreanDate(date: string | Date): string {
  const value = typeof date === "string" ? parseISO(date) : date
  return format(value, "M월 d일 (EEE)", { locale: ko })
}

export function formatKoreanTime(time: string, isAllDay: boolean): string {
  if (isAllDay || time === "종일") return "종일"

  const match = time.match(/(\d{1,2}):(\d{2})/)
  if (!match) return time

  const hours = Number(match[1])
  const minutes = Number(match[2])
  const period = hours < 12 ? "오전" : "오후"
  const hour12 = hours % 12 === 0 ? 12 : hours % 12

  return `${period} ${hour12}:${String(minutes).padStart(2, "0")}`
}

export function isToday(date: string | Date, reference = new Date()): boolean {
  const value = typeof date === "string" ? parseISO(date) : date
  return isSameDay(value, reference)
}

export function isPastSchedule(schedule: Schedule, reference = new Date()): boolean {
  const scheduleDate = startOfDay(parseScheduleDate(schedule))
  const today = startOfDay(reference)
  return isBefore(scheduleDate, today)
}

export function isWeekendDate(date: string | Date): boolean {
  const value = typeof date === "string" ? parseISO(date) : date
  return isWeekend(value)
}

export function isHolidaySchedule(schedule: Schedule): boolean {
  return schedule.title.includes("공휴일") || schedule.title.includes("크리스마스")
}

export function getDepartmentColor(department: string): string {
  if (DEPARTMENT_COLORS[department]) return DEPARTMENT_COLORS[department]

  const hash = department.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return FALLBACK_COLORS[hash % FALLBACK_COLORS.length]
}

export function groupByDate(schedules: Schedule[]): Map<string, Schedule[]> {
  const grouped = new Map<string, Schedule[]>()

  for (const schedule of schedules) {
    const existing = grouped.get(schedule.date) ?? []
    existing.push(schedule)
    grouped.set(schedule.date, existing)
  }

  for (const [date, items] of grouped) {
    grouped.set(
      date,
      [...items].sort((a, b) => a.sortMinutes - b.sortMinutes)
    )
  }

  return grouped
}

export function getTodaySchedules(
  schedules: Schedule[],
  reference = new Date()
): Schedule[] {
  return schedules.filter((schedule) => isToday(schedule.date, reference))
}

export function getUpcomingSchedules(
  schedules: Schedule[],
  limit = 3,
  reference = new Date()
): Schedule[] {
  const today = startOfDay(reference)

  return schedules
    .filter((schedule) => {
      const scheduleDate = startOfDay(parseScheduleDate(schedule))
      return isAfter(scheduleDate, today) || isSameDay(scheduleDate, today)
    })
    .filter((schedule) => !isToday(schedule.date, reference))
    .slice(0, limit)
}

export function getRelativeDayLabel(date: string, reference = new Date()): string {
  const target = startOfDay(parseISO(date))
  const today = startOfDay(reference)
  const tomorrow = addDays(today, 1)

  if (isSameDay(target, today)) return "오늘"
  if (isSameDay(target, tomorrow)) return "내일"

  const diffMs = target.getTime() - today.getTime()
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays > 0) return `${diffDays}일 후`
  return `${Math.abs(diffDays)}일 전`
}

export function getUniqueDepartments(schedules: Schedule[]): string[] {
  return [...new Set(schedules.map((schedule) => schedule.department))].sort()
}

export function filterSchedules(
  schedules: Schedule[],
  options: {
    search?: string
    department?: string
    hidePast?: boolean
    reference?: Date
  }
): Schedule[] {
  const { search = "", department = "all", hidePast = true, reference = new Date() } =
    options
  const query = search.trim().toLowerCase()

  return schedules.filter((schedule) => {
    if (hidePast && isPastSchedule(schedule, reference)) return false
    if (department !== "all" && schedule.department !== department) return false

    if (!query) return true

    return (
      schedule.title.toLowerCase().includes(query) ||
      schedule.notes.toLowerCase().includes(query) ||
      schedule.department.toLowerCase().includes(query)
    )
  })
}

export function getWeekScheduleCount(
  schedules: Schedule[],
  reference = new Date()
): number {
  const weekStart = startOfWeek(reference, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(reference, { weekStartsOn: 1 })

  return schedules.filter((schedule) => {
    const date = parseScheduleDate(schedule)
    return date >= weekStart && date <= weekEnd
  }).length
}

export function getRemainingScheduleCount(
  schedules: Schedule[],
  reference = new Date()
): number {
  const today = startOfDay(reference)

  return schedules.filter((schedule) => {
    const scheduleDate = startOfDay(parseScheduleDate(schedule))
    return isAfter(scheduleDate, today) || isSameDay(scheduleDate, today)
  }).length
}

export function getCompletedCount(schedules: Schedule[]): number {
  return schedules.filter((schedule) => schedule.status === "completed").length
}

export function getScheduleReferenceDate(
  schedules: Schedule[],
  now = new Date()
): Date {
  if (schedules.length === 0) return now

  const sortedDates = [...new Set(schedules.map((schedule) => schedule.date))].sort()
  const minDate = startOfDay(parseISO(sortedDates[0]))
  const maxDate = startOfDay(parseISO(sortedDates[sortedDates.length - 1]))
  const today = startOfDay(now)

  if (today >= minDate && today <= maxDate) {
    return now
  }

  const firstPending = schedules.find((schedule) => schedule.status === "pending")
  if (firstPending) {
    return parseScheduleDate(firstPending)
  }

  const midIndex = Math.floor(sortedDates.length / 3)
  return startOfDay(parseISO(sortedDates[midIndex]))
}

export function isUsingScheduleContextDate(
  schedules: Schedule[],
  now = new Date()
): boolean {
  const reference = getScheduleReferenceDate(schedules, now)
  return !isSameDay(startOfDay(reference), startOfDay(now))
}
