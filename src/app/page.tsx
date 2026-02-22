"use client"

import * as React from "react"
import { collection, addDoc, serverTimestamp, DocumentData, CollectionReference } from "firebase/firestore"
import { useFirestore } from "@/firebase"
import { Alert } from "@/lib/types"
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
    <main className="h-screen w-screen overflow-hidden">
      <LiveFeedCard onAddAlert={handleAddAlert} />
    </main>
  )
}
