"use client"

import { Filter } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Toggle } from "@/components/ui/toggle"

type ScheduleFiltersProps = {
  search: string
  department: string
  hidePast: boolean
  departments: string[]
  onSearchChange: (value: string) => void
  onDepartmentChange: (value: string) => void
  onHidePastChange: (value: boolean) => void
}

export function ScheduleFilters({
  search,
  department,
  hidePast,
  departments,
  onSearchChange,
  onDepartmentChange,
  onHidePastChange,
}: ScheduleFiltersProps) {
  const filterControls = (
    <>
      <Input
        placeholder="일정, 부서, 비고 검색..."
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        className="w-full"
      />
      <Select value={department} onValueChange={onDepartmentChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder="부서 선택" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">전체 부서</SelectItem>
          {departments.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Toggle
        pressed={hidePast}
        onPressedChange={onHidePastChange}
        variant="outline"
        className="w-full justify-center"
      >
        지난 일정 숨기기
      </Toggle>
    </>
  )

  return (
    <div className="space-y-3">
      <div className="hidden gap-3 md:grid md:grid-cols-[1fr_220px_auto]">
        {filterControls}
      </div>

      <div className="md:hidden">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" className="w-full justify-start gap-2">
              <Filter className="size-4" />
              필터
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[min(100vw-2rem,360px)] space-y-3" align="start">
            {filterControls}
          </PopoverContent>
        </Popover>
      </div>
    </div>
  )
}
