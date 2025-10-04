'use server';
/**
 * @fileOverview Analyzes soil from an image and recommends suitable crops.
 *
 * - analyzeSoilAndRecommendCropsFromImage - A function that handles the soil analysis and crop recommendation process.
 * - AnalyzeSoilAndRecommendCropsFromImageInput - The input type for the analyzeSoilAndRecommendCropsFromImage function.
 * - AnalyzeSoilAndRecommendCropsFromImageOutput - The return type for the analyzeSoilAndRecommendCropsFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSoilAndRecommendCropsFromImageInputSchema = z.object({
  soilPhotoDataUri: z
    .string()
    .describe(
      "A photo of the soil, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.string().describe('The language for the response.'),
});
export type AnalyzeSoilAndRecommendCropsFromImageInput = z.infer<typeof AnalyzeSoilAndRecommendCropsFromImageInputSchema>;

const AnalyzeSoilAndRecommendCropsFromImageOutputSchema = z.object({
  soilType: z.string().describe('The type of soil identified in the image.'),
  recommendedCrops: z.array(z.string()).describe('A list of crops recommended for the identified soil type.'),
});
export type AnalyzeSoilAndRecommendCropsFromImageOutput = z.infer<typeof AnalyzeSoilAndRecommendCropsFromImageOutputSchema>;

export async function analyzeSoilAndRecommendCropsFromImage(input: AnalyzeSoilAndRecommendCropsFromImageInput): Promise<AnalyzeSoilAndRecommendCropsFromImageOutput> {
  return analyzeSoilAndRecommendCropsFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSoilAndRecommendCropsFromImagePrompt',
  input: {schema: AnalyzeSoilAndRecommendCropsFromImageInputSchema},
  output: {schema: AnalyzeSoilAndRecommendCropsFromImageOutputSchema},
  prompt: `You are an expert soil analyst and agricultural advisor. A farmer has provided a photo of their soil. Analyze the soil in the photo, identify the soil type, and recommend suitable crops that can be grown in that type of soil.

Respond in the language: {{{language}}}

Soil Photo: {{media url=soilPhotoDataUri}}

Respond in a structured JSON format.
`,
});

const analyzeSoilAndRecommendCropsFromImageFlow = ai.defineFlow(
  {
    name: 'analyzeSoilAndRecommendCropsFromImageFlow',
    inputSchema: AnalyzeSoilAndRecommendCropsFromImageInputSchema,
    outputSchema: AnalyzeSoilAndRecommendCropsFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
