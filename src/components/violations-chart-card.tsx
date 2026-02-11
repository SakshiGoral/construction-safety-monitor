"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { Alert } from "@/lib/types"

type ViolationsChartCardProps = {
  alerts: Alert[]
}

const chartConfig = {
  total: {
    label: "Violations",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function ViolationsChartCard({ alerts }: ViolationsChartCardProps) {
  const chartData = [
    { name: "No Helmet", total: alerts.filter(a => a.violationType === 'No Helmet').length },
    { name: "No Jacket", total: alerts.filter(a => a.violationType === 'No Jacket').length },
    { name: "Unsafe Zone", total: alerts.filter(a => a.violationType === 'Unsafe Zone').length },
    { name: "Object Falling", total: alerts.filter(a => a.violationType === 'Object Falling').length },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Violation Trends</CardTitle>
        <CardDescription>Breakdown of safety violations recorded today.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <BarChart accessibilityLayer data={chartData}>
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
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="total" fill="var(--color-total)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
