import { ScheduleDashboard } from "@/components/schedule-dashboard"
import { fetchSchedules } from "@/lib/sheets"

export default async function Page() {
  const { schedules, lastFetchedAt } = await fetchSchedules()

  return <ScheduleDashboard schedules={schedules} lastFetchedAt={lastFetchedAt} />
}
