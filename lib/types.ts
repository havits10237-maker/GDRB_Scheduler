export type ScheduleStatus = "completed" | "pending"

export type Schedule = {
  id: string
  date: string
  dayOfWeek: string
  time: string
  title: string
  department: string
  notes: string
  status?: ScheduleStatus
  isAllDay: boolean
  sortMinutes: number
}

export type SchedulesResponse = {
  schedules: Schedule[]
  lastFetchedAt: string
}
