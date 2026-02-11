export type Worker = {
  id?: string; // Firestore document ID
  workerId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  faceImageUrl: string;
};

export type Attendance = {
  id?: string;
  workerId: string;
  name:string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
};

export type Alert = {
  id?: string;
  workerId: string;
  workerName: string;
  violationType: 'No Helmet' | 'No Jacket' | 'Unsafe Zone' | 'Object Falling';
  timestamp: any; // Can be Date, string, or Firestore Timestamp
  zone: string;
};

export type WorkerFormData = Omit<Worker, 'id' | 'workerId' | 'faceImageUrl'>;
