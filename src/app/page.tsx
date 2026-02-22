"use client"

import * as React from "react"
import { collection, addDoc, query, orderBy, where, serverTimestamp, DocumentData, CollectionReference } from "firebase/firestore"
import { useAuth, useFirestore, useCollection, useUser } from "@/firebase"
import { signInAnonymously } from "firebase/auth"
import { Alert } from "@/lib/types"
import DashboardLayout from "@/components/dashboard-layout"
import { LiveFeedCard } from "@/components/live-feed-card"
import { AlertsCard } from "@/components/alerts-card"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

export default function DashboardPage() {
  const auth = useAuth();
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore()

  React.useEffect(() => {
    if (!userLoading && !user && auth) {
      signInAnonymously(auth).catch((error) => {
        console.error("Anonymous sign-in failed:", error);
      });
    }
  }, [user, userLoading, auth]);

  const alertsRef = React.useMemo(() => {
    if (!firestore) return null;
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return query(
      collection(firestore, 'alerts'),
      where('timestamp', '>=', twentyFourHoursAgo),
      orderBy('timestamp', 'desc')
    );
  }, [firestore]);
  const { data: alerts } = useCollection<Alert>(alertsRef);

  const alertsData = alerts || [];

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
  }

  if (userLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2 space-y-4">
            <LiveFeedCard onAddAlert={handleAddAlert} />
          </div>
          <div className="space-y-4 lg:col-span-1">
            <AlertsCard alerts={alertsData} />
          </div>
        </div>
      </main>
    </DashboardLayout>
  )
}
