export type Alert = {
  id?: string;
  workerId: string;
  workerName: string;
  violationType: 'No Helmet' | 'No Jacket' | 'Unsafe Zone' | 'Object Falling';
  timestamp: any; // Can be Date, string, or Firestore Timestamp
  zone: string;
};
