'use server';
/**
 * @fileOverview Recommends seeds and fertilizers based on location and soil type.
 *
 * - recommendSeedAndFertilizer - A function that handles the recommendation process.
 * - RecommendSeedAndFertilizerInput - The input type for the recommendSeedAndFertilizer function.
 * - RecommendSeedAndFertilizerOutput - The return type for the recommendSeedAndFertilizer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendSeedAndFertilizerInputSchema = z.object({
  location: z.string().describe('The geographical location of the farm.'),
  soilType: z.string().describe('The type of soil on the farm.'),
  crop: z.string().optional().describe('The specific crop being planted (if any).'),
  language: z.string().describe('The language for the response.'),
});
export type RecommendSeedAndFertilizerInput = z.infer<typeof RecommendSeedAndFertilizerInputSchema>;

const SeedRecommendationSchema = z.object({
    name: z.string().describe('The name or variety of the seed.'),
    reasoning: z.string().describe('The reason this seed is recommended.'),
});

const FertilizerRecommendationSchema = z.object({
    name: z.string().describe('The name or type of the fertilizer.'),
    application: z.string().describe('Instructions on how and when to apply the fertilizer.'),
    reasoning: z.string().describe('The reason this fertilizer is recommended.'),
});

const RecommendSeedAndFertilizerOutputSchema = z.object({
  seedRecommendations: z.array(SeedRecommendationSchema).describe('A list of recommended seeds.'),
  fertilizerRecommendations: z.array(FertilizerRecommendationSchema).describe('A list of recommended fertilizers.'),
});
export type RecommendSeedAndFertilizerOutput = z.infer<typeof RecommendSeedAndFertilizerOutputSchema>;

export async function recommendSeedAndFertilizer(input: RecommendSeedAndFertilizerInput): Promise<RecommendSeedAndFertilizerOutput> {
  return recommendSeedAndFertilizerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendSeedAndFertilizerPrompt',
  input: {schema: RecommendSeedAndFertilizerInputSchema},
  output: {schema: RecommendSeedAndFertilizerOutputSchema},
  prompt: `You are an expert agronomist. A farmer needs recommendations for seeds and fertilizers.

Respond in the language: {{{language}}}

Farm Information:
Location: {{{location}}}
Soil Type: {{{soilType}}}
{{#if crop}}
Crop: {{{crop}}}
{{/if}}

Based on this information, provide a list of recommended seeds and a list of recommended fertilizers. For each seed, explain why it is suitable. For each fertilizer, explain why it is recommended and provide brief application instructions.
`,
});

const recommendSeedAndFertilizerFlow = ai.defineFlow(
  {
    name: 'recommendSeedAndFertilizerFlow',
    inputSchema: RecommendSeedAndFertilizerInputSchema,
    outputSchema: RecommendSeedAndFertilizerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
