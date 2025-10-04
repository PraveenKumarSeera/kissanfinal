'use server';

/**
 * @fileOverview Diagnoses plant diseases from an image and recommends remedies.
 *
 * - diagnosePlantDiseaseFromImage - A function that handles the plant disease diagnosis process from an image.
 * - DiagnosePlantDiseaseFromImageInput - The input type for the diagnosePlantDiseaseFromImage function.
 * - DiagnosePlantDiseaseFromImageOutput - The return type for the diagnosePlantDiseaseFromImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DiagnosePlantDiseaseFromImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo of a plant leaf, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // prettier-ignore
    ),
  language: z.string().describe('The language for the response.'),
});
export type DiagnosePlantDiseaseFromImageInput = z.infer<
  typeof DiagnosePlantDiseaseFromImageInputSchema
>;

const DiagnosePlantDiseaseFromImageOutputSchema = z.object({
  diseaseIdentification: z.object({
    diseaseDetected: z
      .boolean()
      .describe('Whether or not a disease was detected.'),
    diseaseName: z.string().describe('The name of the identified disease.'),
    confidenceLevel: z
      .number()
      .describe('The confidence level of the disease identification.'),
  }),
  remedies: z.object({
    organicRemedies: z
      .string()
      .describe('Recommended organic remedies for the disease.'),
    chemicalRemedies: z
      .string()
      .describe('Recommended chemical remedies for the disease.'),
  }),
});
export type DiagnosePlantDiseaseFromImageOutput = z.infer<
  typeof DiagnosePlantDiseaseFromImageOutputSchema
>;

export async function diagnosePlantDiseaseFromImage(
  input: DiagnosePlantDiseaseFromImageInput
): Promise<DiagnosePlantDiseaseFromImageOutput> {
  return diagnosePlantDiseaseFromImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnosePlantDiseaseFromImagePrompt',
  input: {schema: DiagnosePlantDiseaseFromImageInputSchema},
  output: {schema: DiagnosePlantDiseaseFromImageOutputSchema},
  prompt: `You are an expert in plant pathology. You will analyze a photo of a plant leaf and identify any potential diseases. If a disease is detected, you will provide both organic and chemical remedies.

Respond in the language: {{{language}}}

Analyze the following image:
{{media url=photoDataUri}}

Respond in the following JSON format:
`,
});

const diagnosePlantDiseaseFromImageFlow = ai.defineFlow(
  {
    name: 'diagnosePlantDiseaseFromImageFlow',
    inputSchema: DiagnosePlantDiseaseFromImageInputSchema,
    outputSchema: DiagnosePlantDiseaseFromImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
