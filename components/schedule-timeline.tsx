"use client"

import { DepartmentBadge } from "@/components/department-badge"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Schedule } from "@/lib/types"
import {
  formatKoreanDate,
  formatKoreanTime,
  groupByDate,
  isHolidaySchedule,
  isPastSchedule,
  isToday,
  isWeekendDate,
} from "@/lib/schedule-utils"
import { cn } from "@/lib/utils"

type ScheduleTimelineProps = {
  schedules: Schedule[]
  referenceDate: Date
  onSelect: (schedule: Schedule) => void
}

export function ScheduleTimeline({
  schedules,
  referenceDate,
  onSelect,
}: ScheduleTimelineProps) {
  const grouped = groupByDate(schedules)
  const dates = [...grouped.keys()].sort()

  if (dates.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        조건에 맞는 일정이 없습니다.
      </div>
    )
  }

  return (
    <ScrollArea className="h-[min(70vh,720px)] pr-3">
      <div className="space-y-8">
        {dates.map((date) => {
          const daySchedules = grouped.get(date) ?? []
          const today = isToday(date, referenceDate)
          const weekend = isWeekendDate(date)

          return (
            <section key={date} className="relative pl-6">
              <div
                className={cn(
                  "absolute top-0 bottom-0 left-2 w-px bg-border",
                  today && "bg-primary"
                )}
              />
              <div
                className={cn(
                  "absolute top-1.5 left-0 size-4 rounded-full border-2 bg-background",
                  today ? "border-primary bg-primary" : "border-border"
                )}
              />

              <div className="mb-3 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3
                    className={cn(
                      "text-sm font-semibold",
                      today && "text-primary"
                    )}
                  >
                    {formatKoreanDate(date)}
                  </h3>
                  {today && <Badge>오늘</Badge>}
                  {weekend && (
                    <Badge variant="outline" className="text-muted-foreground">
                      주말
                    </Badge>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                {daySchedules.map((schedule) => {
                  const past = isPastSchedule(schedule, referenceDate)
                  const holiday = isHolidaySchedule(schedule)

                  return (
                    <button
                      key={schedule.id}
                      type="button"
                      onClick={() => onSelect(schedule)}
                      className={cn(
                        "w-full rounded-lg border p-4 text-left transition-colors hover:bg-muted/50",
                        past && "opacity-60",
                        today && "border-primary/30",
                        holiday && "border-destructive/30 bg-destructive/5"
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {schedule.isAllDay ? (
                          <Badge variant="outline">종일</Badge>
                        ) : (
                          <span className="text-sm font-medium tabular-nums">
                            {formatKoreanTime(schedule.time, schedule.isAllDay)}
                          </span>
                        )}
                        <DepartmentBadge department={schedule.department} />
                        {holiday && <Badge variant="destructive">법정 공휴일</Badge>}
                        {schedule.status === "completed" && (
                          <Badge variant="secondary">완료</Badge>
                        )}
                      </div>
                      <p className="mt-2 font-medium leading-snug">{schedule.title}</p>
                      {schedule.notes && (
                        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                          {schedule.notes}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </ScrollArea>
  )
}
