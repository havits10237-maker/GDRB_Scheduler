"use client"

import { useMemo, useState } from "react"
import { ko } from "date-fns/locale"
import { parseISO } from "date-fns"

import { DepartmentBadge } from "@/components/department-badge"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Schedule } from "@/lib/types"
import {
  formatKoreanDate,
  formatKoreanTime,
  groupByDate,
  isToday,
} from "@/lib/schedule-utils"
import { cn } from "@/lib/utils"

type ScheduleCalendarProps = {
  schedules: Schedule[]
  referenceDate: Date
  onSelect: (schedule: Schedule) => void
}

export function ScheduleCalendar({
  schedules,
  referenceDate,
  onSelect,
}: ScheduleCalendarProps) {
  const grouped = useMemo(() => groupByDate(schedules), [schedules])
  const scheduleDates = useMemo(
    () => [...grouped.keys()].map((date) => parseISO(date)),
    [grouped]
  )

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    referenceDate
  )

  const selectedKey = selectedDate
    ? selectedDate.toISOString().slice(0, 10)
    : undefined
  const selectedSchedules = selectedKey ? (grouped.get(selectedKey) ?? []) : []

  return (
    <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
      <Card>
        <CardContent className="p-3">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            locale={ko}
            defaultMonth={new Date(2025, 11, 1)}
            modifiers={{
              hasSchedule: scheduleDates,
              today: referenceDate,
            }}
            modifiersClassNames={{
              hasSchedule:
                "relative after:absolute after:bottom-1 after:left-1/2 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-primary",
              today: "ring-2 ring-primary ring-offset-2",
            }}
            className="mx-auto"
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex flex-wrap items-center gap-2 text-base">
            {selectedDate ? formatKoreanDate(selectedDate) : "날짜를 선택하세요"}
            {selectedDate && isToday(selectedDate, referenceDate) && (
              <Badge>오늘</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {selectedSchedules.length === 0 ? (
            <p className="text-sm text-muted-foreground">이 날짜에 일정이 없습니다.</p>
          ) : (
            selectedSchedules.map((schedule) => (
              <button
                key={schedule.id}
                type="button"
                onClick={() => onSelect(schedule)}
                className={cn(
                  "w-full rounded-lg border p-3 text-left transition-colors hover:bg-muted/50"
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {schedule.isAllDay ? (
                    <Badge variant="outline">종일</Badge>
                  ) : (
                    <span className="text-sm font-medium">
                      {formatKoreanTime(schedule.time, schedule.isAllDay)}
                    </span>
                  )}
                  <DepartmentBadge department={schedule.department} />
                </div>
                <p className="mt-2 font-medium">{schedule.title}</p>
              </button>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
