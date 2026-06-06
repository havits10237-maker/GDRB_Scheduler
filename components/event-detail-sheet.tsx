"use client"

import { Badge } from "@/components/ui/badge"
import { DepartmentBadge } from "@/components/department-badge"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import type { Schedule } from "@/lib/types"
import {
  formatKoreanDate,
  formatKoreanTime,
  isHolidaySchedule,
} from "@/lib/schedule-utils"

type EventDetailSheetProps = {
  schedule: Schedule | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function EventDetailSheet({
  schedule,
  open,
  onOpenChange,
}: EventDetailSheetProps) {
  if (!schedule) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="pr-8 text-left leading-snug">{schedule.title}</SheetTitle>
          <SheetDescription className="text-left">
            {formatKoreanDate(schedule.date)} · {schedule.dayOfWeek}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-5 px-4 pb-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">시간</p>
            <p className="text-sm">
              {schedule.isAllDay ? (
                <Badge variant="outline">종일</Badge>
              ) : (
                formatKoreanTime(schedule.time, schedule.isAllDay)
              )}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">담당 부서</p>
            <DepartmentBadge department={schedule.department} />
          </div>

          {schedule.status && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">진행 상태</p>
              <Badge variant={schedule.status === "completed" ? "default" : "secondary"}>
                {schedule.status === "completed" ? "완료" : "진행 중"}
              </Badge>
            </div>
          )}

          {isHolidaySchedule(schedule) && (
            <Badge variant="destructive">법정 공휴일</Badge>
          )}

          {schedule.notes && (
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">비고</p>
              <p className="text-sm leading-relaxed text-foreground/90">{schedule.notes}</p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
