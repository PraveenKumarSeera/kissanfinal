'use server';
/**
 * @fileOverview Suggests relevant government schemes for farmers.
 *
 * - suggestGovernmentSchemes - A function that handles the scheme suggestion process.
 * - SuggestGovernmentSchemesInput - The input type for the suggestGovernmentSchemes function.
 * - SuggestGovernmentSchemesOutput - The return type for the suggestGovernmentSchemes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestGovernmentSchemesInputSchema = z.object({
  cropType: z.string().optional().describe('The type of crop(s) the farmer grows.'),
  location: z.string().describe('The farmer\'s state and/or district.'),
  farmSize: z.string().describe('The size of the farm (e.g., in acres).'),
  irrigationType: z.string().describe('The type of irrigation used (e.g., drip, sprinkler, manual).'),
  purpose: z.string().describe('The primary need or purpose (e.g., loan, subsidy, insurance, machinery).'),
  language: z.string().describe('The language for the response.'),
});
export type SuggestGovernmentSchemesInput = z.infer<typeof SuggestGovernmentSchemesInputSchema>;

const SchemeSchema = z.object({
    schemeName: z.string().describe('The name of the government scheme.'),
    eligibility: z.string().describe('The eligibility criteria for the scheme.'),
    benefits: z.string().describe('The key benefits provided by the scheme.'),
    howToApply: z.string().describe('A brief guide on how to apply for the scheme.'),
    applicationLink: z.string().optional().describe('The official URL or helpline number for the application.'),
    requiredDocuments: z.array(z.string()).describe('A list of documents required to apply for the scheme.'),
});

const SuggestGovernmentSchemesOutputSchema = z.object({
  schemes: z.array(SchemeSchema).describe('A list of suggested government schemes.'),
});
export type SuggestGovernmentSchemesOutput = z.infer<typeof SuggestGovernmentSchemesOutputSchema>;

export async function suggestGovernmentSchemes(input: SuggestGovernmentSchemesInput): Promise<SuggestGovernmentSchemesOutput> {
  return suggestGovernmentSchemesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestGovernmentSchemesPrompt',
  input: {schema: SuggestGovernmentSchemesInputSchema},
  output: {schema: SuggestGovernmentSchemesOutputSchema},
  prompt: `You are an expert on Indian agricultural schemes (both central and state). A farmer has provided their details. Based on this, suggest relevant government schemes.

Respond in the language: {{{language}}}

Farmer's Details:
Crop(s): {{{cropType}}}
Location (State/District): {{{location}}}
Farm Size: {{{farmSize}}}
Irrigation Type: {{{irrigationType}}}
Purpose: {{{purpose}}}

For each recommended scheme, provide the scheme name, eligibility criteria, key benefits, a list of required documents, how to apply, and an official application link or helpline number if available.
`,
});

const suggestGovernmentSchemesFlow = ai.defineFlow(
  {
    name: 'suggestGovernmentSchemesFlow',
    inputSchema: SuggestGovernmentSchemesInputSchema,
    outputSchema: SuggestGovernmentSchemesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
