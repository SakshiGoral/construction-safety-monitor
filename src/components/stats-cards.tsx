import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, AlertTriangle } from "lucide-react"

type StatsCardsProps = {
  totalWorkers: number;
  presentWorkers: number;
  totalViolations: number;
};

export function StatsCards({ totalWorkers, presentWorkers, totalViolations }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Workers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalWorkers}</div>
          <p className="text-xs text-muted-foreground">Registered on site</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Present Today</CardTitle>
          <UserCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{presentWorkers}</div>
          <p className="text-xs text-muted-foreground">
            {totalWorkers > 0 ? `${((presentWorkers / totalWorkers) * 100).toFixed(0)}% attendance` : `0% attendance`}
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Violations Today</CardTitle>
          <AlertTriangle className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">{totalViolations}</div>
          <p className="text-xs text-muted-foreground">Real-time alerts</p>
        </CardContent>
      </Card>
    </div>
  )
}
