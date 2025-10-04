'use server';

/**
 * @fileOverview This file defines a Genkit flow to generate appealing titles and descriptions for produce listings from raw data.
 *
 * - generateProduceListing - A function that takes raw produce data and returns an appealing title and description.
 * - GenerateProduceListingInput - The input type for the generateProduceListing function.
 * - GenerateProduceListingOutput - The return type for the generateProduceListing function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProduceListingInputSchema = z.object({
  produceName: z.string().describe('The name of the produce being listed.'),
  variety: z.string().describe('The specific variety of the produce.'),
  quantity: z.string().describe('The quantity of the produce available (e.g., 10 kg, 5 boxes).'),
  price: z.string().describe('The price of the produce (e.g., $2 per kg, $15 per box).'),
  location: z.string().describe('The location where the produce is grown.'),
  qualityDetails: z.string().describe('Details about the quality of the produce (e.g., organic, freshly harvested).'),
  language: z.string().describe('The language for the response.'),
});
export type GenerateProduceListingInput = z.infer<typeof GenerateProduceListingInputSchema>;

const GenerateProduceListingOutputSchema = z.object({
  title: z.string().describe('An appealing title for the produce listing.'),
  description: z.string().describe('An engaging description for the produce listing.'),
});
export type GenerateProduceListingOutput = z.infer<typeof GenerateProduceListingOutputSchema>;

export async function generateProduceListing(input: GenerateProduceListingInput): Promise<GenerateProduceListingOutput> {
  return generateProduceListingFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProduceListingPrompt',
  input: {schema: GenerateProduceListingInputSchema},
  output: {schema: GenerateProduceListingOutputSchema},
  prompt: `You are a marketing expert specializing in creating compelling produce listings for farmers.

  Given the following information about the produce, generate an appealing title and an engaging description to attract potential buyers.

  Respond in the language: {{{language}}}

  Produce Name: {{{produceName}}}
  Variety: {{{variety}}}
  Quantity: {{{quantity}}}
  Price: {{{price}}}
  Location: {{{location}}}
  Quality Details: {{{qualityDetails}}}

  Title:
  Description: `,
});

const generateProduceListingFlow = ai.defineFlow(
  {
    name: 'generateProduceListingFlow',
    inputSchema: GenerateProduceListingInputSchema,
    outputSchema: GenerateProduceListingOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
