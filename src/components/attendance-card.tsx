import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserCheck } from "lucide-react"
import type { Attendance, Worker } from "@/lib/types"
import { ScrollArea } from "./ui/scroll-area"

type AttendanceCardProps = {
  attendance: Attendance[]
  workers: Worker[]
}

export function AttendanceCard({ attendance, workers }: AttendanceCardProps) {
  const getWorkerImage = (workerId: string) => {
    return workers.find(w => w.id === workerId)?.faceImageUrl || ''
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" /> Today's Attendance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[240px] pr-4">
          <div className="space-y-4">
            {attendance.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                     <p>No workers have checked in yet today.</p>
                </div>
            ) : (
            attendance
            .sort((a,b) => a.time.localeCompare(b.time))
            .map((record) => (
              <div key={record.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={getWorkerImage(record.workerId)} alt={record.name} />
                  <AvatarFallback>{record.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                  <p className="text-sm font-medium leading-none">{record.name}</p>
                  <p className="text-sm text-muted-foreground">ID: {record.workerId}</p>
                </div>
                <div className="ml-auto font-medium">{record.time}</div>
              </div>
            )))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
