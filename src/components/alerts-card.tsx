import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle, Clock, Download } from "lucide-react"
import { format, formatDistanceToNow } from "date-fns"
import type { Alert } from "@/lib/types"
import { ScrollArea } from "./ui/scroll-area"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { useToast } from "@/hooks/use-toast"

type AlertsCardProps = {
  alerts: Alert[]
}

const getViolationColor = (type: Alert['violationType']) => {
    switch (type) {
        case 'No Helmet': return 'bg-red-500';
        case 'No Jacket': return 'bg-yellow-500';
        case 'Unsafe Zone': return 'bg-orange-500';
        case 'Object Falling': return 'bg-purple-500';
        default: return 'bg-gray-500';
    }
}

export function AlertsCard({ alerts }: AlertsCardProps) {
  const { toast } = useToast()

  const handleExport = () => {
    if (!alerts || alerts.length === 0) {
      toast({
        title: "No Data to Export",
        description: "There are no alerts to export.",
      })
      return
    }

    const headers = ['Timestamp', 'Worker Name', 'Worker ID', 'Violation Type', 'Zone'];
    
    const csvRows = [
      headers.join(','),
      ...alerts.map(alert => {
        const timestamp = alert.timestamp?.toDate 
          ? alert.timestamp.toDate().toISOString() 
          : new Date(alert.timestamp || Date.now()).toISOString();
        
        // Escape commas in data
        const workerName = `"${alert.workerName}"`; 
        const violationType = `"${alert.violationType}"`;
        const zone = `"${alert.zone}"`;

        return [timestamp, workerName, alert.workerId, violationType, zone].join(',');
      })
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const formattedDate = format(new Date(), 'yyyy-MM-dd');
    link.setAttribute('download', `safety-alerts-${formattedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          <CardTitle>Safety Alerts</CardTitle>
        </div>
        <Button variant="outline" size="sm" onClick={handleExport}>
          <Download className="mr-2 h-4 w-4" />
          Export
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[240px] pr-4">
          <div className="space-y-4">
            {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                    <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-full mb-4">
                         <AlertTriangle className="h-6 w-6 text-green-500" />
                    </div>
                    <p className="font-medium">All Clear!</p>
                    <p className="text-sm">No safety violations detected.</p>
                </div>
            ) : (
                alerts.map((alert) => (
              <div key={alert.id} className="flex items-start space-x-4">
                <div className={`mt-1.5 h-2 w-2 rounded-full flex-shrink-0 ${getViolationColor(alert.violationType)}`} />
                <div className="flex-1 space-y-1">
                  <p className="text-sm font-medium leading-none">
                    {alert.workerName} - <span className="font-normal text-muted-foreground">{alert.workerId}</span>
                  </p>
                  <Badge variant={alert.violationType === 'Unsafe Zone' || alert.violationType === 'No Helmet' ? "destructive" : "secondary"}>
                    {alert.violationType}
                  </Badge>
                  <p className="flex items-center text-xs text-muted-foreground">
                    <Clock className="mr-1.5 h-3 w-3" />
                    {formatDistanceToNow(new Date(alert.timestamp?.toDate ? alert.timestamp.toDate() : alert.timestamp), { addSuffix: true })} in {alert.zone}
                  </p>
                </div>
              </div>
            ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
