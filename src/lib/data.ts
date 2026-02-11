import { PlaceHolderImages } from "./placeholder-images";
import type { Worker, Attendance, Alert } from "./types";

const workers: Worker[] = [
  {
    id: "W001",
    name: "Rahul Kumar",
    phone: "9876543210",
    email: "rahul.k@example.com",
    address: "123 MG Road, Mumbai",
    faceImageUrl: PlaceHolderImages.find(img => img.id === 'worker-1')?.imageUrl || '',
  },
  {
    id: "W002",
    name: "Priya Singh",
    phone: "9876543211",
    email: "priya.s@example.com",
    address: "456 Park Street, Delhi",
    faceImageUrl: PlaceHolderImages.find(img => img.id === 'worker-2')?.imageUrl || '',
  },
  {
    id: "W003",
    name: "Amit Patel",
    phone: "9876543212",
    email: "amit.p@example.com",
    address: "789 Lake View, Bangalore",
    faceImageUrl: PlaceHolderImages.find(img => img.id === 'worker-3')?.imageUrl || '',
  },
  {
    id: "W004",
    name: "Sunita Devi",
    phone: "9876543213",
    email: "sunita.d@example.com",
    address: "101 River Side, Kolkata",
    faceImageUrl: PlaceHolderImages.find(img => img.id === 'worker-4')?.imageUrl || '',
  },
  {
    id: "W005",
    name: "Vikram Rathod",
    phone: "9876543214",
    email: "vikram.r@example.com",
    address: "212 Hill Top, Pune",
    faceImageUrl: PlaceHolderImages.find(img => img.id === 'worker-5')?.imageUrl || '',
  },
];

const today = new Date();
const todayStr = today.toISOString().split('T')[0];

const attendance: Attendance[] = [
  { id: "A001", workerId: "W001", name: "Rahul Kumar", date: todayStr, time: "08:58" },
  { id: "A002", workerId: "W003", name: "Amit Patel", date: todayStr, time: "09:01" },
  { id: "A003", workerId: "W004", name: "Sunita Devi", date: todayStr, time: "09:05" },
];

const alerts: Alert[] = [
  {
    id: "AL001",
    workerId: "W001",
    workerName: "Rahul Kumar",
    violationType: "No Helmet",
    timestamp: new Date(today.getTime() - 10 * 60000), // 10 minutes ago
    zone: "Zone A",
  },
  {
    id: "AL002",
    workerId: "W005",
    workerName: "Vikram Rathod",
    violationType: "Unsafe Zone",
    timestamp: new Date(today.getTime() - 5 * 60000), // 5 minutes ago
    zone: "Zone C (Restricted)",
  },
];

export const getWorkers = (): Worker[] => workers;
export const getAttendance = (): Attendance[] => attendance;
export const getAlerts = (): Alert[] => alerts;
