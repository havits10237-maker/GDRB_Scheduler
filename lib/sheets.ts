import type { Schedule, ScheduleStatus } from "@/lib/types"

const REVALIDATE_SECONDS = 300

function parseCsvLine(line: string): string[] {
  const fields: string[] = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === "," && !inQuotes) {
      fields.push(current.trim())
      current = ""
      continue
    }

    current += char
  }

  fields.push(current.trim())
  return fields
}

function normalizeDate(raw: string): string | null {
  const match = raw.match(/(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})/)
  if (!match) return null

  const [, year, month, day] = match
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
}

function parseTimeToMinutes(time: string): number {
  if (!time || time === "종일") return 0

  const match = time.match(/(\d{1,2}):(\d{2})/)
  if (!match) return 0

  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours * 60 + minutes
}

function parseStatus(raw: string): ScheduleStatus | undefined {
  const value = raw.trim().toUpperCase()
  if (value === "TRUE" || value === "완료" || value === "Y") return "completed"
  if (value === "FALSE" || value === "미완료" || value === "N") return "pending"
  return undefined
}

function rowToSchedule(row: string[], index: number): Schedule | null {
  const [dateRaw, dayOfWeek, time, title, department, statusRaw, notes] = row
  const date = normalizeDate(dateRaw ?? "")

  if (!date || !title?.trim()) return null

  const normalizedTime = (time ?? "").trim() || "종일"
  const isAllDay = normalizedTime === "종일"

  return {
    id: `${date}-${index}`,
    date,
    dayOfWeek: (dayOfWeek ?? "").trim(),
    time: normalizedTime,
    title: title.trim(),
    department: (department ?? "-").trim() || "-",
    notes: (notes ?? "").trim(),
    status: parseStatus(statusRaw ?? ""),
    isAllDay,
    sortMinutes: isAllDay ? -1 : parseTimeToMinutes(normalizedTime),
  }
}

export function parseSchedulesCsv(csv: string): Schedule[] {
  const lines = csv
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length <= 1) return []

  return lines
    .slice(1)
    .map((line, index) => rowToSchedule(parseCsvLine(line), index))
    .filter((schedule): schedule is Schedule => schedule !== null)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date)
      return a.sortMinutes - b.sortMinutes
    })
}

export function getSheetExportUrl(): string {
  const sheetId =
    process.env.GOOGLE_SHEET_ID ??
    "1P--wtuvsTjwTc4ry_fk7GSQmgqqXL9QSUF0ZHNBtw24"
  const gid = process.env.GOOGLE_SHEET_GID ?? "0"

  return `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`
}

export async function fetchSchedules(): Promise<{
  schedules: Schedule[]
  lastFetchedAt: string
}> {
  const response = await fetch(getSheetExportUrl(), {
    next: { revalidate: REVALIDATE_SECONDS },
  })

  if (!response.ok) {
    throw new Error(`스프레드시트를 불러오지 못했습니다. (${response.status})`)
  }

  const csv = await response.text()
  const schedules = parseSchedulesCsv(csv)

  return {
    schedules,
    lastFetchedAt: new Date().toISOString(),
  }
}
