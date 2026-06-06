"use client"

import { CalendarRange, LayoutList, List } from "lucide-react"

import { ScheduleCalendar } from "@/components/schedule-calendar"
import { ScheduleList } from "@/components/schedule-list"
import { ScheduleTimeline } from "@/components/schedule-timeline"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Schedule } from "@/lib/types"

type ScheduleViewTabsProps = {
  schedules: Schedule[]
  referenceDate: Date
  onSelect: (schedule: Schedule) => void
}

export function ScheduleViewTabs({
  schedules,
  referenceDate,
  onSelect,
}: ScheduleViewTabsProps) {
  return (
    <Tabs defaultValue="timeline" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="calendar" className="gap-1.5">
          <CalendarRange className="size-4" />
          <span className="hidden sm:inline">달력</span>
        </TabsTrigger>
        <TabsTrigger value="timeline" className="gap-1.5">
          <LayoutList className="size-4" />
          <span className="hidden sm:inline">타임라인</span>
        </TabsTrigger>
        <TabsTrigger value="list" className="gap-1.5">
          <List className="size-4" />
          <span className="hidden sm:inline">목록</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="calendar" className="mt-4">
        <ScheduleCalendar
          schedules={schedules}
          referenceDate={referenceDate}
          onSelect={onSelect}
        />
      </TabsContent>

      <TabsContent value="timeline" className="mt-4">
        <ScheduleTimeline
          schedules={schedules}
          referenceDate={referenceDate}
          onSelect={onSelect}
        />
      </TabsContent>

      <TabsContent value="list" className="mt-4">
        <ScheduleList
          schedules={schedules}
          referenceDate={referenceDate}
          onSelect={onSelect}
        />
      </TabsContent>
    </Tabs>
  )
}
