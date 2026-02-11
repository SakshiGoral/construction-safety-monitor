'use server';

/**
 * @fileOverview A flow for sending safety alert notifications.
 *
 * - sendAlertNotification - A function that handles sending a notification for a given safety alert.
 * - SendAlertNotificationInput - The input type for the sendAlertNotification function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AlertSchema = z.object({
    workerId: z.string(),
    workerName: z.string(),
    violationType: z.enum(['No Helmet', 'No Jacket', 'Unsafe Zone', 'Object Falling']),
    zone: z.string(),
});

const SendAlertNotificationInputSchema = z.object({
  alert: AlertSchema,
});
export type SendAlertNotificationInput = z.infer<typeof SendAlertNotificationInputSchema>;


// This is an exported wrapper function that can be called from client-side code.
export async function sendAlertNotification(input: SendAlertNotificationInput): Promise<void> {
  return sendAlertNotificationFlow(input);
}


const sendAlertNotificationFlow = ai.defineFlow(
  {
    name: 'sendAlertNotificationFlow',
    inputSchema: SendAlertNotificationInputSchema,
    outputSchema: z.void(),
  },
  async ({ alert }) => {
    // In a real application, this flow would integrate with a notification service
    // like Twilio for SMS or an email service like SendGrid/Nodemailer.
    
    // For this prototype, we will just log the notification to the console.
    console.log('--- 🚨 Sending Safety Alert Notification ---');
    console.log(`Violation: ${alert.violationType}`);
    console.log(`Worker: ${alert.workerName} (${alert.workerId})`);
    console.log(`Zone: ${alert.zone}`);
    console.log('-------------------------------------------');

    // Example of how you would structure an email/SMS message:
    const message = `Safety Alert: ${alert.workerName} detected for '${alert.violationType}' violation in ${alert.zone}.`;
    
    // TODO: Add email or SMS sending logic here.
  }
);
