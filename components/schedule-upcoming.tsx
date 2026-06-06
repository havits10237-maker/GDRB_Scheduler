"use client"

import { ArrowRight } from "lucide-react"

import { DepartmentBadge } from "@/components/department-badge"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Schedule } from "@/lib/types"
import {
  formatKoreanDate,
  formatKoreanTime,
  getRelativeDayLabel,
} from "@/lib/schedule-utils"

type ScheduleUpcomingProps = {
  schedules: Schedule[]
  referenceDate: Date
  onSelect: (schedule: Schedule) => void
}

export function ScheduleUpcoming({
  schedules,
  referenceDate,
  onSelect,
}: ScheduleUpcomingProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">다가오는 일정</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {schedules.length === 0 ? (
          <p className="text-sm text-muted-foreground">예정된 일정이 없습니다.</p>
        ) : (
          schedules.map((schedule) => (
            <button
              key={schedule.id}
              type="button"
              onClick={() => onSelect(schedule)}
              className="flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted/50"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {getRelativeDayLabel(schedule.date, referenceDate)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatKoreanDate(schedule.date)}
                  </span>
                </div>
                <p className="font-medium leading-snug">{schedule.title}</p>
                <div className="flex flex-wrap items-center gap-2">
                  {schedule.isAllDay ? (
                    <Badge variant="outline">종일</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {formatKoreanTime(schedule.time, schedule.isAllDay)}
                    </span>
                  )}
                  <DepartmentBadge department={schedule.department} />
                </div>
              </div>
              <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground" />
            </button>
          ))
        )}
      </CardContent>
    </Card>
  )
}
