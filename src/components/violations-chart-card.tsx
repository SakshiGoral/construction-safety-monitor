"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartTooltipContent } from "@/components/ui/chart"
import type { Alert } from "@/lib/types"

type ViolationsChartCardProps = {
  alerts: Alert[]
}

export function ViolationsChartCard({ alerts }: ViolationsChartCardProps) {
  const chartData = [
    { name: "No Helmet", total: alerts.filter(a => a.violationType === 'No Helmet').length },
    { name: "No Jacket", total: alerts.filter(a => a.violationType === 'No Jacket').length },
    { name: "Unsafe Zone", total: alerts.filter(a => a.violationType === 'Unsafe Zone').length },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Violation Trends</CardTitle>
        <CardDescription>Breakdown of safety violations recorded today.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                content={<ChartTooltipContent />}
              />
              <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
