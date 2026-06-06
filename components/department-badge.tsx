import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getDepartmentColor } from "@/lib/schedule-utils"

type DepartmentBadgeProps = {
  department: string
  className?: string
}

export function DepartmentBadge({ department, className }: DepartmentBadgeProps) {
  return (
    <Badge variant="secondary" className={cn(getDepartmentColor(department), className)}>
      {department}
    </Badge>
  )
}
