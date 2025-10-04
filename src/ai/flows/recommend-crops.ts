// src/ai/flows/recommend-crops.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for recommending crops based on location and soil type.
 *
 * - recommendCrops - A function that takes location and soil type as input and returns a list of recommended crops.
 * - RecommendCropsInput - The input type for the recommendCrops function.
 * - RecommendCropsOutput - The output type for the recommendCrops function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendCropsInputSchema = z.object({
  location: z.string().describe('The location of the farm.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  specificSoilCharacteristics: z.string().optional().describe('Specific characteristics about the soil, such as pH level or nutrient deficiencies.'),
  specificWeatherConditions: z.string().optional().describe('Specific weather conditions to consider, such as drought or excessive rainfall.'),
  language: z.string().describe('The language for the response.'),
});
export type RecommendCropsInput = z.infer<typeof RecommendCropsInputSchema>;

const RecommendCropsOutputSchema = z.object({
  crops: z.array(z.string()).describe('A list of recommended crops for the given location and soil type.'),
  reasoning: z.string().describe('The reasoning behind the crop recommendations.'),
});
export type RecommendCropsOutput = z.infer<typeof RecommendCropsOutputSchema>;

export async function recommendCrops(input: RecommendCropsInput): Promise<RecommendCropsOutput> {
  return recommendCropsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendCropsPrompt',
  input: {schema: RecommendCropsInputSchema},
  output: {schema: RecommendCropsOutputSchema},
  prompt: `You are an expert agricultural advisor. A farmer will provide you with their location and soil type, and you will recommend a list of suitable crops.

Respond in the language: {{{language}}}

Location: {{{location}}}
Soil Type: {{{soilType}}}

{{#if specificSoilCharacteristics}}
Specific Soil Characteristics: {{{specificSoilCharacteristics}}}
{{/if}}

{{#if specificWeatherConditions}}
Specific Weather Conditions: {{{specificWeatherConditions}}}
{{/if}}

Based on this information, recommend suitable crops and briefly explain your reasoning.

Format your response as follows:

Crops: [list of crops]
Reasoning: [explanation of why these crops are recommended]`,
});

const recommendCropsFlow = ai.defineFlow(
  {
    name: 'recommendCropsFlow',
    inputSchema: RecommendCropsInputSchema,
    outputSchema: RecommendCropsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
