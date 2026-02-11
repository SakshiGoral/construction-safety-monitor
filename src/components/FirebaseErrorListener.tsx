'use client';

import { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import type { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleError = (error: FirestorePermissionError) => {
      console.error("Firestore Permission Error:", error);
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description:
          'An operation was blocked by security rules. Check the console for details.',
      });
    };

    errorEmitter.on('permission-error', handleError);

  }, [toast]);

  return null;
}
