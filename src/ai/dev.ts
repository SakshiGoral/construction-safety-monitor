import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-alerts.ts';
import '@/ai/flows/suggest-safety-improvements.ts';
import '@/ai/flows/send-alert-notification.ts';
