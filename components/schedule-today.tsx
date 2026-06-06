"use client"

import { CalendarDays } from "lucide-react"

import { DepartmentBadge } from "@/components/department-badge"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Schedule } from "@/lib/types"
import { formatKoreanDate, formatKoreanTime } from "@/lib/schedule-utils"
import { cn } from "@/lib/utils"

type ScheduleTodayProps = {
  schedules: Schedule[]
  referenceDate: Date
  onSelect: (schedule: Schedule) => void
}

export function ScheduleToday({
  schedules,
  referenceDate,
  onSelect,
}: ScheduleTodayProps) {
  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDays className="size-4 text-primary" />
          오늘의 일정
          <span className="text-sm font-normal text-muted-foreground">
            {formatKoreanDate(referenceDate)}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {schedules.length === 0 ? (
          <p className="text-sm text-muted-foreground">오늘 예정된 일정이 없습니다.</p>
        ) : (
          schedules.map((schedule) => (
            <button
              key={schedule.id}
              type="button"
              onClick={() => onSelect(schedule)}
              className={cn(
                "flex w-full flex-col gap-2 rounded-lg border bg-background p-3 text-left transition-colors hover:bg-muted/50"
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
              <p className="font-medium leading-snug">{schedule.title}</p>
              {schedule.notes && (
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {schedule.notes}
                </p>
              )}
            </button>
          ))
        )}
      </CardContent>
    </Card>
  )
}
