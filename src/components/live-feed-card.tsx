"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert as AlertType, Attendance, Worker } from "@/lib/types"
import { Video, TriangleAlert } from "lucide-react"
import { format } from "date-fns"
import { Alert, AlertDescription, AlertTitle } from "./ui/alert"
import { useToast } from "@/hooks/use-toast"

type LiveFeedCardProps = {
  workers: Worker[]
  onAddAlert: (alert: Omit<AlertType, 'id' | 'timestamp'>) => void
  onAddAttendance: (attendance: Omit<Attendance, 'id'>) => void
}

const VIOLATION_COOLDOWN_MS = 10000; // 10 seconds

export function LiveFeedCard({ workers, onAddAlert, onAddAttendance }: LiveFeedCardProps) {
  const [personInFrame, setPersonInFrame] = React.useState(false);
  const [detectedWorker, setDetectedWorker] = React.useState<Worker | null>(null)
  const [ppeStatus, setPpeStatus] = React.useState<{ helmet: boolean; jacket: boolean }>({ helmet: true, jacket: true })
  const [inUnsafeZone, setInUnsafeZone] = React.useState(false)
  const [fallingObject, setFallingObject] = React.useState(false);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | undefined>(undefined);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const lastAlertTimes = React.useRef<Record<string, number>>({})

  const triggerAlert = React.useCallback((worker: Worker | null, violationType: AlertType['violationType']) => {
    const workerId = worker?.workerId || 'N/A';
    const workerName = worker?.name || 'Unknown Person';
    
    const key = `${workerId}-${violationType}`
    const now = Date.now()
    const lastAlertTime = lastAlertTimes.current[key] || 0

    if (now - lastAlertTime > VIOLATION_COOLDOWN_MS) {
      lastAlertTimes.current[key] = now
      onAddAlert({
        workerId: workerId,
        workerName: workerName,
        violationType,
        zone: violationType === 'Unsafe Zone' ? 'Zone C (Restricted)' : 'Zone A',
      })
    }
  }, [onAddAlert])

  React.useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [toast]);

  React.useEffect(() => {
    if (!hasCameraPermission) return

    const simulationInterval = setInterval(() => {
      const isPersonVisible = Math.random() < 0.8; // 80% chance a person is in the frame
      setPersonInFrame(isPersonVisible);
      
      let currentWorker: Worker | null = null;
      
      if (isPersonVisible) {
        // If a person is visible, check if they are a known worker (50% chance if workers exist)
        if (workers.length > 0 && Math.random() < 0.5) {
            currentWorker = workers[Math.floor(Math.random() * workers.length)];
            setDetectedWorker(currentWorker);
            
            // Log attendance for the known worker
            onAddAttendance({
                workerId: currentWorker.workerId,
                name: currentWorker.name,
                date: format(new Date(), "yyyy-MM-dd"),
                time: format(new Date(), "HH:mm"),
            });
        } else {
            setDetectedWorker(null);
        }

        // --- Run detections for the visible person ---

        // 1. PPE detection
        const helmetOk = Math.random() > 0.3; // 70% chance of wearing helmet
        const jacketOk = Math.random() > 0.3; // 70% chance of wearing jacket
        setPpeStatus({ helmet: helmetOk, jacket: jacketOk });
        if (!helmetOk) triggerAlert(currentWorker, 'No Helmet');
        if (!jacketOk) triggerAlert(currentWorker, 'No Jacket');

        // 2. Unsafe Zone detection
        const inZone = Math.random() < 0.25; // 25% chance of being in an unsafe zone
        setInUnsafeZone(inZone);
        if (inZone) triggerAlert(currentWorker, 'Unsafe Zone');
        
      } else {
        // No person in frame, reset states
        setDetectedWorker(null);
        setPpeStatus({ helmet: true, jacket: true });
        setInUnsafeZone(false);
      }
      
      // 3. Falling Object detection (independent of person)
      if (Math.random() < 0.15) { // 15% chance of a falling object
        setFallingObject(true);
        triggerAlert(null, 'Object Falling');
        setTimeout(() => setFallingObject(false), 2000); // Animation duration
      }

    }, 3500); // Run simulation every 3.5 seconds

    return () => clearInterval(simulationInterval)
  }, [hasCameraPermission, workers, onAddAttendance, triggerAlert])

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Video className="h-5 w-5" /> Live Camera Feed
        </CardTitle>
        <Badge variant={personInFrame ? "default" : "secondary"}>
            <span className="relative flex h-2 w-2 mr-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${personInFrame ? "bg-green-400" : "bg-gray-400" } opacity-75`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${personInFrame ? "bg-green-500" : "bg-gray-500"}`}></span>
            </span>
            {personInFrame ? "Active" : "Idle"}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-black">
          <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
          <div className="absolute inset-0 bg-black/20" />
          
          {hasCameraPermission === false && (
            <div className="absolute inset-0 flex items-center justify-center bg-background">
                <Alert variant="destructive" className="max-w-md">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access in your browser to use this feature. Refresh the page after granting permission.
                    </AlertDescription>
                </Alert>
            </div>
           )}

          {inUnsafeZone && <div className="absolute top-1/4 left-1/2 w-1/3 h-1/2 border-4 border-dashed border-red-500/70 bg-red-500/20 flex items-center justify-center animate-pulse">
            <p className="text-white font-bold bg-red-500/50 px-2 py-1 rounded">UNSAFE ZONE</p>
          </div>}

          {fallingObject && (
            <div className="absolute top-0 left-1/4 animate-bounce">
              <TriangleAlert className="h-16 w-16 text-yellow-400" fill="rgba(250, 204, 21, 0.5)" />
            </div>
          )}

          {personInFrame && (
            <div className="absolute bottom-4 left-4 rounded-lg bg-background/80 p-4 backdrop-blur-sm shadow-lg animate-in fade-in-50">
              {detectedWorker ? (
                <>
                  <h3 className="font-bold text-lg text-foreground">{detectedWorker.name}</h3>
                  <p className="text-sm text-muted-foreground">ID: {detectedWorker.workerId}</p>
                </>
              ) : (
                 <h3 className="font-bold text-lg text-foreground">Person Detected</h3>
              )}

              <div className="mt-2 space-y-1 text-sm">
                <span>Helmet: <Badge variant={ppeStatus.helmet ? "secondary" : "destructive"}>{ppeStatus.helmet ? "OK" : "MISSING"}</Badge></span>
                <span className="ml-2">Jacket: <Badge variant={ppeStatus.jacket ? "secondary" : "destructive"}>{ppeStatus.jacket ? "OK" : "MISSING"}</Badge></span>
              </div>
            </div>
          )}
           {!personInFrame && hasCameraPermission && (
            <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-white font-medium bg-black/30 px-3 py-1 rounded-full">Scanning for activity...</p>
            </div>
           )}
        </div>
      </CardContent>
    </Card>
  )
}
