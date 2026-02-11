"use client"

import * as React from "react"
import { Alert, Attendance, Worker } from "@/lib/types"
import { getAlerts, getAttendance, getWorkers } from "@/lib/data"
import DashboardLayout from "@/components/dashboard-layout"
import { StatsCards } from "@/components/stats-cards"
import { LiveFeedCard } from "@/components/live-feed-card"
import { ViolationsChartCard } from "@/components/violations-chart-card"
import { AlertsCard } from "@/components/alerts-card"
import { AttendanceCard } from "@/components/attendance-card"
import { WorkersCard } from "@/components/workers-card"

export default function DashboardPage() {
  const [workers, setWorkers] = React.useState<Worker[]>([])
  const [attendance, setAttendance] = React.useState<Attendance[]>([])
  const [alerts, setAlerts] = React.useState<Alert[]>([])
  const [isClient, setIsClient] = React.useState(false)

  React.useEffect(() => {
    setIsClient(true)
    setWorkers(getWorkers())
    setAttendance(getAttendance())
    setAlerts(getAlerts())
  }, [])
  
  const handleAddWorker = (newWorker: Worker) => {
    setWorkers(prev => [newWorker, ...prev])
  }
  
  const handleAddAttendance = (newAttendance: Attendance) => {
    // Prevent duplicate attendance for the same worker on the same day
    const alreadyAttended = attendance.some(
      att => att.workerId === newAttendance.workerId && att.date === newAttendance.date
    )
    if (!alreadyAttended) {
      setAttendance(prev => [newAttendance, ...prev])
    }
  }

  const handleAddAlert = (newAlert: Alert) => {
    setAlerts(prev => [newAlert, ...prev])
  }

  return (
    <DashboardLayout>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <StatsCards
          totalWorkers={workers.length}
          presentWorkers={attendance.length}
          totalViolations={alerts.length}
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2 space-y-4">
            <LiveFeedCard
              workers={workers}
              onAddAlert={handleAddAlert}
              onAddAttendance={handleAddAttendance}
            />
            {isClient && <ViolationsChartCard alerts={alerts} />}
          </div>
          <div className="space-y-4 lg:col-span-1">
            <AlertsCard alerts={alerts} />
            <AttendanceCard attendance={attendance} workers={workers} />
            <WorkersCard workers={workers} onAddWorker={handleAddWorker} />
          </div>
        </div>
      </main>
    </DashboardLayout>
  )
}
