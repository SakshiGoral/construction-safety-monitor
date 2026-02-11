// SummarizeAlerts
'use server';
/**
 * @fileOverview This file defines a Genkit flow to summarize safety alerts.
 *
 * - summarizeAlerts - A function that generates a daily summary of safety alerts.
 * - SummarizeAlertsInput - The input type for the summarizeAlerts function (currently empty).
 * - SummarizeAlertsOutput - The return type for the summarizeAlerts function, containing the summary.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeAlertsInputSchema = z.object({});
export type SummarizeAlertsInput = z.infer<typeof SummarizeAlertsInputSchema>;

const SummarizeAlertsOutputSchema = z.object({
  summary: z.string().describe('A summary of the safety alerts.'),
});
export type SummarizeAlertsOutput = z.infer<typeof SummarizeAlertsOutputSchema>;

export async function summarizeAlerts(input: SummarizeAlertsInput): Promise<SummarizeAlertsOutput> {
  return summarizeAlertsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeAlertsPrompt',
  input: {schema: SummarizeAlertsInputSchema},
  output: {schema: SummarizeAlertsOutputSchema},
  prompt: `You are an AI assistant tasked with summarizing safety alerts for a construction site.
  Your goal is to provide a concise overview of the alerts, highlighting any recurring issues or potential problem areas.
  Consider the following alerts:
  
  {{alerts}}
  
  Provide a summary that includes:
  - The total number of alerts.
  - The most common types of violations.
  - Any specific zones with frequent violations.
  - Any workers who consistently trigger alerts.
  - Recommendations for addressing the identified issues.
  
  The summary should be no more than 200 words.
  `,
});

const summarizeAlertsFlow = ai.defineFlow(
  {
    name: 'summarizeAlertsFlow',
    inputSchema: SummarizeAlertsInputSchema,
    outputSchema: SummarizeAlertsOutputSchema,
  },
  async input => {
    // TODO: Fetch alerts from Firebase
    const alerts = 'No alerts available.'; // Replace with actual alerts data
    const {output} = await prompt({...input, alerts});
    return output!;
  }
);
