"use client"

import { useMemo, useState } from "react"
import { format } from "date-fns"
import { ko } from "date-fns/locale"
import { RefreshCw } from "lucide-react"

import { EventDetailSheet } from "@/components/event-detail-sheet"
import { ScheduleFilters } from "@/components/schedule-filters"
import { ScheduleToday } from "@/components/schedule-today"
import { ScheduleUpcoming } from "@/components/schedule-upcoming"
import { ScheduleViewTabs } from "@/components/schedule-view-tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Schedule } from "@/lib/types"
import {
  filterSchedules,
  formatKoreanDate,
  getCompletedCount,
  getRemainingScheduleCount,
  getScheduleReferenceDate,
  getTodaySchedules,
  getUniqueDepartments,
  getUpcomingSchedules,
  getWeekScheduleCount,
  isUsingScheduleContextDate,
} from "@/lib/schedule-utils"

type ScheduleDashboardProps = {
  schedules: Schedule[]
  lastFetchedAt: string
}

export function ScheduleDashboard({
  schedules,
  lastFetchedAt,
}: ScheduleDashboardProps) {
  const referenceDate = useMemo(
    () => getScheduleReferenceDate(schedules),
    [schedules]
  )

  const isContextDate = useMemo(
    () => isUsingScheduleContextDate(schedules),
    [schedules]
  )

  const [search, setSearch] = useState("")
  const [department, setDepartment] = useState("all")
  const [hidePast, setHidePast] = useState(true)
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const departments = useMemo(() => getUniqueDepartments(schedules), [schedules])

  const filteredSchedules = useMemo(
    () =>
      filterSchedules(schedules, {
        search,
        department,
        hidePast,
        reference: referenceDate,
      }),
    [schedules, search, department, hidePast, referenceDate]
  )

  const todaySchedules = useMemo(
    () => getTodaySchedules(schedules, referenceDate),
    [schedules, referenceDate]
  )

  const upcomingSchedules = useMemo(
    () => getUpcomingSchedules(schedules, 3, referenceDate),
    [schedules, referenceDate]
  )

  const handleSelect = (schedule: Schedule) => {
    setSelectedSchedule(schedule)
    setDetailOpen(true)
  }

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-7xl flex-col gap-6 p-4 md:p-6">
      <header className="space-y-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">골든래빗</p>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              2025년 12월 일정 대시보드
            </h1>
            <p className="text-sm text-muted-foreground">
              마지막 갱신:{" "}
              {format(new Date(lastFetchedAt), "M월 d일 HH:mm", { locale: ko })}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="size-4" />
            새로고침
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {isContextDate && (
            <Badge variant="outline">일정 기준일: {formatKoreanDate(referenceDate)}</Badge>
          )}
          <Badge variant="secondary">전체 {schedules.length}건</Badge>
          <Badge variant="secondary">이번 주 {getWeekScheduleCount(schedules, referenceDate)}건</Badge>
          <Badge variant="secondary">남은 일정 {getRemainingScheduleCount(schedules, referenceDate)}건</Badge>
          <Badge variant="secondary">완료 {getCompletedCount(schedules)}건</Badge>
        </div>
      </header>

      <section className="grid gap-4 lg:grid-cols-2">
        <ScheduleToday
          schedules={todaySchedules}
          referenceDate={referenceDate}
          onSelect={handleSelect}
        />
        <ScheduleUpcoming
          schedules={upcomingSchedules}
          referenceDate={referenceDate}
          onSelect={handleSelect}
        />
      </section>

      <section className="space-y-4">
        <ScheduleFilters
          search={search}
          department={department}
          hidePast={hidePast}
          departments={departments}
          onSearchChange={setSearch}
          onDepartmentChange={setDepartment}
          onHidePastChange={setHidePast}
        />

        <ScheduleViewTabs
          schedules={filteredSchedules}
          referenceDate={referenceDate}
          onSelect={handleSelect}
        />
      </section>

      <EventDetailSheet
        schedule={selectedSchedule}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  )
}
