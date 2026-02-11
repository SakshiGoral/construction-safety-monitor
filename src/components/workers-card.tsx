"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Users, UserPlus } from "lucide-react"
import type { Worker } from "@/lib/types"
import { ScrollArea } from "./ui/scroll-area"
import { useForm, SubmitHandler } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form"
import { Textarea } from "./ui/textarea"
import { useToast } from "@/hooks/use-toast"

type WorkersCardProps = {
  workers: Worker[]
  onAddWorker: (worker: Worker) => void
}

const workerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  phone: z.string().regex(/^\d{10}$/, "Phone number must be 10 digits."),
  email: z.string().email("Invalid email address."),
  address: z.string().min(5, "Address is too short."),
})

type WorkerFormData = z.infer<typeof workerSchema>

export function WorkersCard({ workers, onAddWorker }: WorkersCardProps) {
  const [open, setOpen] = React.useState(false)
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

  const onSubmit: SubmitHandler<WorkerFormData> = (data) => {
    const newWorkerId = `W${(workers.length + 1).toString().padStart(3, '0')}`
    const newWorker: Worker = {
      id: newWorkerId,
      ...data,
      faceImageUrl: `https://picsum.photos/seed/${newWorkerId}/100/100`,
    }
    onAddWorker(newWorker)
    toast({
      title: "Worker Registered",
      description: `${data.name} has been added to the system.`,
    })
    form.reset()
    setOpen(false)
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
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Register New Worker</DialogTitle>
              <DialogDescription>
                Fill in the details below. Face capture will be simulated.
              </DialogDescription>
            </DialogHeader>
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
                  <Button type="submit">Register Worker</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[240px] pr-4">
            <div className="space-y-4">
            {workers.map((worker) => (
                <div key={worker.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={worker.faceImageUrl} alt={worker.name} />
                    <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{worker.name}</p>
                    <p className="text-sm text-muted-foreground">{worker.email}</p>
                </div>
                <div className="ml-auto font-medium text-xs text-muted-foreground">ID: {worker.id}</div>
                </div>
            ))}
            </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
