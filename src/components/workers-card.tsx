"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Users, UserPlus, Camera, Check } from "lucide-react"
import type { Worker, WorkerFormData } from "@/lib/types"
import { ScrollArea } from "./ui/scroll-area"
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form"
import { Textarea } from "./ui/textarea"
import { Alert, AlertTitle, AlertDescription } from "./ui/alert"
import { useToast } from "@/hooks/use-toast"

type WorkersCardProps = {
  workers: Worker[]
  onAddWorker: (workerData: WorkerFormData, faceImage: string | null) => void
}

const workerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  phone: z.string().min(10, "Phone number is too short.").regex(/^\d+$/, "Invalid phone number."),
  email: z.string().email("Invalid email address."),
  address: z.string().min(5, "Address is too short."),
})

export function WorkersCard({ workers, onAddWorker }: WorkersCardProps) {
  const [open, setOpen] = React.useState(false)
  const [hasCameraPermission, setHasCameraPermission] = React.useState<boolean | undefined>(undefined);
  const [capturedImage, setCapturedImage] = React.useState<string | null>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const { toast } = useToast()

  const form = useForm<WorkerFormData>({
    resolver: zodResolver(workerSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
    },
  })

  React.useEffect(() => {
    let stream: MediaStream | null = null;
    const getCameraPermission = async () => {
      if (open) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: "destructive",
            title: "Camera Access Denied",
            description: "Please enable camera permissions in your browser settings to register a worker.",
          });
        }
      }
    };

    getCameraPermission();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
       if (!open) {
        setCapturedImage(null);
        setHasCameraPermission(undefined);
      }
    }
  }, [open, toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUri);
      }
    }
  };

  const onSubmit: SubmitHandler<WorkerFormData> = (data) => {
    onAddWorker(data, capturedImage);
    form.reset();
    setCapturedImage(null);
    setOpen(false);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
            <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Worker Roster
            </CardTitle>
            <CardDescription>
                List of all registered workers.
            </CardDescription>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="ml-auto gap-1">
              <UserPlus className="h-4 w-4" />
              Register
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Register New Worker</DialogTitle>
              <DialogDescription>
                Fill in the details below and capture a photo for face recognition.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
                {hasCameraPermission === undefined && <div className="flex items-center justify-center h-full text-muted-foreground">Loading camera...</div>}
                
                <video ref={videoRef} className={`w-full h-full object-cover ${capturedImage || hasCameraPermission === false || hasCameraPermission === undefined ? 'hidden' : ''}`} autoPlay muted playsInline />

                {hasCameraPermission === false && (
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                        <Alert variant="destructive">
                            <AlertTitle>Camera Access Denied</AlertTitle>
                            <AlertDescription>
                                Cannot register worker without camera access. Please grant permission in your browser settings.
                            </AlertDescription>
                        </Alert>
                    </div>
                )}
                {capturedImage && <img src={capturedImage} alt="Captured worker face" className="w-full h-full object-cover" />}
                <canvas ref={canvasRef} className="hidden" />
              </div>
              <div className="flex justify-center">
                {capturedImage ? (
                  <Button variant="secondary" onClick={() => setCapturedImage(null)}>
                    <Camera className="mr-2 h-4 w-4" />
                    Retake Photo
                  </Button>
                ) : (
                  <Button onClick={handleCapture} disabled={!hasCameraPermission}>
                    <Camera className="mr-2 h-4 w-4" />
                    Capture Photo
                  </Button>
                )}
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="john.d@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="9876543210" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Home Address</FormLabel>
                      <FormControl>
                        <Textarea placeholder="123 Main St, Anytown, USA" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={!capturedImage}>
                    <Check className="mr-2 h-4 w-4"/>
                    Register Worker
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[240px] pr-4">
            <div className="space-y-4">
            {workers.length === 0 ? (
                <div className="flex items-center justify-center h-full text-center text-muted-foreground">
                    <p>No workers registered yet.</p>
                </div>
            ) : workers.map((worker) => (
                <div key={worker.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={worker.faceImageUrl} alt={worker.name} />
                    <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{worker.name}</p>
                    <p className="text-sm text-muted-foreground">{worker.email}</p>
                </div>
                <div className="ml-auto font-medium text-xs text-muted-foreground">ID: {worker.workerId}</div>
                </div>
            ))}
            </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
