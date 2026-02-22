"use client"

import * as React from "react"
import { collection, addDoc, serverTimestamp, DocumentData, CollectionReference } from "firebase/firestore"
import { useFirestore } from "@/firebase"
import { Alert } from "@/lib/types"
import DashboardLayout from "@/components/dashboard-layout"
import { LiveFeedCard } from "@/components/live-feed-card"
import { errorEmitter } from "@/firebase/error-emitter"
import { FirestorePermissionError } from "@/firebase/errors"

export default function DashboardPage() {
  const firestore = useFirestore()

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

  return (
    <DashboardLayout>
      <main className="flex-1 space-y-4 p-4 pt-6 md:p-8">
        <LiveFeedCard onAddAlert={handleAddAlert} />
      </main>
    </DashboardLayout>
  )
}
