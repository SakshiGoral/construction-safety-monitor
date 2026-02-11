'use server';

/**
 * @fileOverview An AI agent that analyzes alert logs and suggests safety improvements.
 *
 * - suggestSafetyImprovements - A function that analyzes alert logs and suggests safety improvements.
 * - SuggestSafetyImprovementsInput - The input type for the suggestSafetyImprovements function.
 * - SuggestSafetyImprovementsOutput - The return type for the suggestSafetyImprovements function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSafetyImprovementsInputSchema = z.object({
  alertLogs: z
    .string()
    .describe(
      'A string containing the alert logs, including worker ID, name, violation type, timestamp, and zone.'
    ),
});
export type SuggestSafetyImprovementsInput = z.infer<
  typeof SuggestSafetyImprovementsInputSchema
>;

const SuggestSafetyImprovementsOutputSchema = z.object({
  suggestions: z
    .string()
    .describe(
      'A list of suggested safety improvements or training topics based on the alert logs.'
    ),
});
export type SuggestSafetyImprovementsOutput = z.infer<
  typeof SuggestSafetyImprovementsOutputSchema
>;

export async function suggestSafetyImprovements(
  input: SuggestSafetyImprovementsInput
): Promise<SuggestSafetyImprovementsOutput> {
  return suggestSafetyImprovementsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSafetyImprovementsPrompt',
  input: {schema: SuggestSafetyImprovementsInputSchema},
  output: {schema: SuggestSafetyImprovementsOutputSchema},
  prompt: `You are an AI safety consultant analyzing construction site alert logs to suggest safety improvements and training topics.

  Analyze the following alert logs and provide a list of actionable suggestions to improve safety and prevent future violations. Focus on identifying patterns and root causes.

  Alert Logs:
  {{alertLogs}}

  Suggestions:`,
});

const suggestSafetyImprovementsFlow = ai.defineFlow(
  {
    name: 'suggestSafetyImprovementsFlow',
    inputSchema: SuggestSafetyImprovementsInputSchema,
    outputSchema: SuggestSafetyImprovementsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
