"use client"

import * as React from "react"
import { collection, addDoc, query, orderBy, where, serverTimestamp, DocumentData, CollectionReference } from "firebase/firestore"
import { useFirestore, useCollection, useUser } from "@/firebase"
import { useRouter } from "next/navigation"
import { Alert, Attendance, Worker, WorkerFormData } from "@/lib/types"
import DashboardLayout from "@/components/dashboard-layout"
import { StatsCards } from "@/components/stats-cards"
import { LiveFeedCard } from "@/components/live-feed-card"
import { ViolationsChartCard } from "@/components/violations-chart-card"
import { AlertsCard } from "@/components/alerts-card"
import { AttendanceCard } from "@/components/attendance-card"
import { WorkersCard } from "@/components/workers-card"
import { useToast } from "@/hooks/use-toast"
import { format } from "date-fns"
import { sendAlertNotification } from "@/ai/flows/send-alert-notification"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"
import { SafetyReportCard } from "@/components/safety-report-card"

export default function DashboardPage() {
  const { user, loading: userLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore()
  const { toast } = useToast()

  React.useEffect(() => {
    if (!userLoading && !user) {
      router.replace('/login');
    }
  }, [user, userLoading, router]);

  const workersRef = React.useMemo(() => firestore && user ? collection(firestore, 'workers') : null, [firestore, user]);
  const { data: workers } = useCollection<Worker>(workersRef);

  const attendanceRef = React.useMemo(() => {
    if (!firestore || !user) return null;
    const todayStr = format(new Date(), "yyyy-MM-dd");
    return query(
      collection(firestore, 'attendance'),
      where('date', '==', todayStr),
      orderBy('time', 'desc')
    );
  }, [firestore, user]);
  const { data: attendance } = useCollection<Attendance>(attendanceRef);

  const alertsRef = React.useMemo(() => {
    if (!firestore || !user) return null;
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return query(
      collection(firestore, 'alerts'),
      where('timestamp', '>=', twentyFourHoursAgo),
      orderBy('timestamp', 'desc')
    );
  }, [firestore, user]);
  const { data: alerts } = useCollection<Alert>(alertsRef);

  const workersData = workers || [];
  const attendanceData = attendance || [];
  const alertsData = alerts || [];

  const handleAddWorker = async (workerData: WorkerFormData, faceImage: string | null) => {
    if (!firestore) return;

    const workerId = `W${((workers?.length || 0) + 1).toString().padStart(3, '0')}`;
    const newWorker: Omit<Worker, 'id'> = {
      ...workerData,
      workerId: workerId,
      faceImageUrl: faceImage || `https://picsum.photos/seed/${workerId}/100/100`,
    }
    
    const workersCollection = collection(firestore, 'workers') as CollectionReference<DocumentData>;
    
    addDoc(workersCollection, newWorker)
      .then(() => {
        toast({
          title: "Worker Registered",
          description: `${workerData.name} has been added to the system.`,
        });
      })
      .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
          path: workersCollection.path,
          operation: 'create',
          requestResourceData: newWorker,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  }

  const handleAddAttendance = async (newAttendance: Omit<Attendance, "id">) => {
    if (!firestore) return;
     // Prevent duplicate attendance for the same worker on the same day
    const alreadyAttended = attendanceData.some(
      att => att.workerId === newAttendance.workerId && att.date === newAttendance.date
    )
    if (!alreadyAttended) {
      const attendanceCollection = collection(firestore, 'attendance') as CollectionReference<DocumentData>;
      addDoc(attendanceCollection, newAttendance)
        .catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: attendanceCollection.path,
            operation: 'create',
            requestResourceData: newAttendance,
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  }

  const handleAddAlert = async (newAlertData: Omit<Alert, "id" | "timestamp">) => {
    if (!firestore) return;
    
    const newAlert = {
      ...newAlertData,
      timestamp: serverTimestamp()
    }
    
    const alertsCollection = collection(firestore, 'alerts') as CollectionReference<DocumentData>;
    addDoc(alertsCollection, newAlert)
     .catch((serverError) => {
        const permissionError = new FirestorePermissionError({
            path: alertsCollection.path,
            operation: 'create',
            requestResourceData: newAlert,
        });
        errorEmitter.emit('permission-error', permissionError);
     });

    // Send notification via AI flow
    sendAlertNotification({ alert: newAlertData });
  }

  if (userLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <StatsCards
          totalWorkers={workersData.length}
          presentWorkers={attendanceData.length}
          totalViolations={alertsData.length}
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2 space-y-4">
            <LiveFeedCard
              workers={workersData}
              onAddAlert={handleAddAlert}
              onAddAttendance={handleAddAttendance}
            />
            <ViolationsChartCard alerts={alertsData} />
          </div>
          <div className="space-y-4 lg:col-span-1">
            <AlertsCard alerts={alertsData} />
            <SafetyReportCard alerts={alertsData} />
            <AttendanceCard attendance={attendanceData} workers={workersData} />
            <WorkersCard workers={workersData} onAddWorker={handleAddWorker} />
          </div>
        </div>
      </main>
    </DashboardLayout>
  )
}
