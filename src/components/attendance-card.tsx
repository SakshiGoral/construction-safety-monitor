import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { UserCheck, Download } from "lucide-react"
import type { Attendance, Worker } from "@/lib/types"
import { ScrollArea } from "./ui/scroll-area"
import { Button } from "./ui/button"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"

type AttendanceCardProps = {
  attendance: Attendance[]
  workers: Worker[]
}

export function AttendanceCard({ attendance, workers }: AttendanceCardProps) {
  const { toast } = useToast()

  const getWorkerImage = (workerId: string) => {
    const worker = workers.find(w => w.workerId === workerId);
    return worker?.faceImageUrl || ''
  }

  const handleExport = () => {
    if (!attendance || attendance.length === 0) {
      toast({
        title: "No Data to Export",
        description: "There is no attendance data to export.",
      })
      return;
    }

    const headers = ['Date', 'Time', 'Worker Name', 'Worker ID'];
    const csvRows = [
      headers.join(','),
      ...attendance.map(record => {
        const row = [
          record.date,
          record.time,
          `"${record.name}"`,
          record.workerId
        ];
        return row.join(',');
      })
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const formattedDate = format(new Date(), 'yyyy-MM-dd');
    link.setAttribute('download', `attendance-${formattedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <UserCheck className="h-5 w-5" />
          <CardTitle>Today's Attendance</CardTitle>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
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
            .sort((a,b) => b.time.localeCompare(a.time))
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
