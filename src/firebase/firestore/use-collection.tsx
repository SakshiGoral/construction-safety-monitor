'use client';
import { useState, useEffect, useMemo } from 'react';
import type { Query, DocumentData } from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

// A utility hook to memoize Firestore queries.
export const useMemoizedQuery = (queryFactory: () => Query | null | undefined) => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return useMemo(queryFactory, [JSON.stringify(queryFactory.toString())]);
};

export function useCollection<T extends DocumentData>(query: Query | null | undefined) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (query === null || query === undefined) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const unsubscribe = onSnapshot(query, (querySnapshot) => {
      const collectionData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as T[];
      setData(collectionData);
      setLoading(false);
      setError(null);
    }, (err) => {
      setError(err);
      setLoading(false);
      
      const permissionError = new FirestorePermissionError({
        path: (query as any).path, // Note: Not all queries have a path. This is a simplification.
        operation: 'list'
      });
      errorEmitter.emit('permission-error', permissionError);
    });

    return () => unsubscribe();
  }, [query]);

  return { data, loading, error };
}
