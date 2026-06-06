"use client"

import { DepartmentBadge } from "@/components/department-badge"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Schedule } from "@/lib/types"
import {
  formatKoreanDate,
  formatKoreanTime,
  isHolidaySchedule,
  isPastSchedule,
  isToday,
} from "@/lib/schedule-utils"
import { cn } from "@/lib/utils"

type ScheduleListProps = {
  schedules: Schedule[]
  referenceDate: Date
  onSelect: (schedule: Schedule) => void
}

export function ScheduleList({
  schedules,
  referenceDate,
  onSelect,
}: ScheduleListProps) {
  if (schedules.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        조건에 맞는 일정이 없습니다.
      </div>
    )
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>날짜</TableHead>
              <TableHead>시간</TableHead>
              <TableHead>일정</TableHead>
              <TableHead>부서</TableHead>
              <TableHead>비고</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedules.map((schedule) => {
              const past = isPastSchedule(schedule, referenceDate)
              const today = isToday(schedule.date, referenceDate)
              const holiday = isHolidaySchedule(schedule)

              return (
                <TableRow
                  key={schedule.id}
                  onClick={() => onSelect(schedule)}
                  className={cn(
                    "cursor-pointer",
                    past && "opacity-60",
                    today && "bg-primary/5"
                  )}
                >
                  <TableCell className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      {formatKoreanDate(schedule.date)}
                      {today && <Badge className="h-5">오늘</Badge>}
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {schedule.isAllDay ? (
                      <Badge variant="outline">종일</Badge>
                    ) : (
                      formatKoreanTime(schedule.time, schedule.isAllDay)
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <p className="font-medium">{schedule.title}</p>
                      {holiday && <Badge variant="destructive">법정 공휴일</Badge>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DepartmentBadge department={schedule.department} />
                  </TableCell>
                  <TableCell className="max-w-xs text-muted-foreground">
                    {schedule.notes || "-"}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {schedules.map((schedule) => {
          const past = isPastSchedule(schedule, referenceDate)
          const today = isToday(schedule.date, referenceDate)

          return (
            <Card
              key={schedule.id}
              className={cn("cursor-pointer", past && "opacity-60", today && "border-primary/30")}
              onClick={() => onSelect(schedule)}
            >
              <CardContent className="space-y-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">
                    {formatKoreanDate(schedule.date)}
                  </span>
                  {today && <Badge>오늘</Badge>}
                  {schedule.isAllDay ? (
                    <Badge variant="outline">종일</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      {formatKoreanTime(schedule.time, schedule.isAllDay)}
                    </span>
                  )}
                </div>
                <p className="font-medium">{schedule.title}</p>
                <DepartmentBadge department={schedule.department} />
                {schedule.notes && (
                  <p className="text-sm text-muted-foreground">{schedule.notes}</p>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </>
  )
}
