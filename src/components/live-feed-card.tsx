"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Alert as AlertType } from "@/lib/types"
import { Video, TriangleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "./ui/alert"
import { useToast } from "@/hooks/use-toast"

type LiveFeedCardProps = {
  onAddAlert: (alert: Omit<AlertType, 'id' | 'timestamp'>) => void
}

const VIOLATION_COOLDOWN_MS = 5000; // 5 seconds

type DetectedPerson = {
  id: string;
  ppeStatus: { helmet: boolean; jacket: boolean };
  position: { top: string; left: string; width: string; height: string };
  inUnsafeZone: boolean;
};

export function LiveFeedCard({ onAddAlert }: LiveFeedCardProps) {
  const [detectedPeople, setDetectedPeople] = React.useState<DetectedPerson[]>([]);
  const [fallingObject, setFallingObject] = React.useState(false);
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | undefined>(undefined);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const { toast } = useToast();

  const lastAlertTimes = React.useRef<Record<string, number>>({})

  const playAlertSound = React.useCallback(() => {
    const audioContext = audioContextRef.current;
    if (!audioContext) {
      console.warn("AudioContext not ready or not supported.");
      return;
    }

    // Resume context if it's suspended (required by modern browsers)
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioContext.currentTime); // A high-pitched beep (A5 note)
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime); // Adjust volume to not be too loud

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2); // Beep for 0.2 seconds
  }, []);

  const triggerAlert = React.useCallback((workerName: string | null, violationType: AlertType['violationType']) => {
    const workerId = 'N/A';
    const name = workerName || 'Unknown';
    
    const key = `${name}-${violationType}`
    const now = Date.now()
    const lastAlertTime = lastAlertTimes.current[key] || 0

    if (now - lastAlertTime > VIOLATION_COOLDOWN_MS) {
      lastAlertTimes.current[key] = now
      onAddAlert({
        workerId: workerId,
        workerName: name,
        violationType,
        zone: violationType === 'Unsafe Zone' ? 'Zone C (Restricted)' : 'Zone A',
      })
      playAlertSound();
    }
  }, [onAddAlert, playAlertSound])

  React.useEffect(() => {
    let stream: MediaStream | null = null;
    const getCameraPermission = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);
        
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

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
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    }
  }, [toast]);

  React.useEffect(() => {
    if (!hasCameraPermission) return

    const simulationInterval = setInterval(() => {
      const people: DetectedPerson[] = [];
      const numPeople = 1 + Math.floor(Math.random() * 2); // 1 or 2 people

      // Define some areas to avoid major overlap
      const positions = [
          // Area 1 (left side)
          { 
              top: `${10 + Math.random() * 10}%`, // 10-20%
              left: `${10 + Math.random() * 15}%`, // 10-25%
              width: `${25 + Math.random() * 10}%`, // 25-35%
              height: `${60 + Math.random() * 15}%`, // 60-75%
          },
          // Area 2 (right side)
          { 
              top: `${15 + Math.random() * 10}%`, // 15-25%
              left: `${50 + Math.random() * 15}%`, // 50-65%
              width: `${25 + Math.random() * 10}%`, // 25-35%
              height: `${60 + Math.random() * 15}%`, // 60-75%
          }
      ];
      
      // Shuffle positions to make it more random
      positions.sort(() => Math.random() - 0.5);

      for (let i = 0; i < numPeople; i++) {
          const helmetOk = Math.random() > 0.3;
          const jacketOk = Math.random() > 0.3;
          const inZone = i === 1 && Math.random() < 0.5;

          const person: DetectedPerson = {
              id: `person-${i + 1}`,
              ppeStatus: { helmet: helmetOk, jacket: jacketOk },
              position: positions[i],
              inUnsafeZone: inZone,
          };
          people.push(person);

          if (!helmetOk) triggerAlert(null, 'No Helmet');
          if (!jacketOk) triggerAlert(null, 'No Jacket');
          if (inZone) triggerAlert(null, 'Unsafe Zone');
      }
      
      setDetectedPeople(people);

      // Falling object detection
      if (Math.random() < 0.15) {
        setFallingObject(true);
        triggerAlert(null, 'Object Falling');
        setTimeout(() => setFallingObject(false), 2000);
      }

    }, 3500); // Run simulation every 3.5 seconds

    return () => clearInterval(simulationInterval)
  }, [hasCameraPermission, triggerAlert])

  const personInFrame = detectedPeople.length > 0;

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video ref={videoRef} className="h-full w-full object-cover" autoPlay muted playsInline />
      <div className="absolute inset-0 bg-black/20" />
      
      <div className="absolute top-4 left-4 flex items-center gap-4">
        <h1 className="flex items-center gap-2 text-xl font-bold text-white bg-black/30 px-3 py-1.5 rounded-full">
            <Video className="h-5 w-5" /> Live Camera Feed
        </h1>
        <Badge variant={personInFrame ? "default" : "secondary"}>
            <span className="relative mr-2 flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${personInFrame ? "bg-green-400" : "bg-gray-400" } opacity-75`}></span>
                <span className={`relative inline-flex h-2 w-2 rounded-full ${personInFrame ? "bg-green-500" : "bg-gray-500"}`}></span>
            </span>
            {personInFrame ? "Active" : "Idle"}
        </Badge>
      </div>

      {hasCameraPermission === false && (
        <div className="absolute inset-0 flex items-center justify-center bg-background">
            <Alert variant="destructive" className="max-w-md">
                <TriangleAlert className="h-4 w-4" />
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                    Please allow camera access in your browser to use this feature. Refresh the page after granting permission.
                </AlertDescription>
            </Alert>
        </div>
       )}

      {fallingObject && (
        <div className="absolute top-0 left-1/4 animate-bounce">
          <TriangleAlert className="h-16 w-16 text-yellow-400" fill="rgba(250, 204, 21, 0.5)" />
        </div>
      )}

      {detectedPeople.map((person) => (
        <div
          key={person.id}
          className="absolute"
          style={{
            ...person.position,
            boxShadow: '0 0 0 3px rgba(255, 255, 255, 0.4)',
            borderRadius: '0.5rem',
          }}
        >
          {person.inUnsafeZone && (
            <div className="absolute inset-0 flex animate-pulse items-center justify-center border-4 border-dashed border-red-500/70 bg-red-500/20 rounded-md">
              <p className="rounded bg-red-500/50 px-2 py-1 text-xs font-bold text-white">UNSAFE ZONE</p>
            </div>
          )}
          <div className="absolute -bottom-12 left-0 w-44 animate-in fade-in-50 rounded-lg bg-background/80 p-2 shadow-lg backdrop-blur-sm">
            <div className="space-y-1 text-xs">
              <span>Helmet: <Badge variant={person.ppeStatus.helmet ? "secondary" : "destructive"}>{person.ppeStatus.helmet ? "OK" : "MISSING"}</Badge></span>
              <span className="mt-1 block">Jacket: <Badge variant={person.ppeStatus.jacket ? "secondary" : "destructive"}>{person.ppeStatus.jacket ? "OK" : "MISSING"}</Badge></span>
            </div>
          </div>
        </div>
      ))}

      {!personInFrame && hasCameraPermission && (
        <div className="absolute inset-0 flex items-center justify-center">
            <p className="rounded-full bg-black/30 px-3 py-1 font-medium text-white">Scanning for activity...</p>
        </div>
       )}
    </div>
  )
}
