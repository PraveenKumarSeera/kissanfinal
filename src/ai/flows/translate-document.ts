'use server';
/**
 * @fileOverview Translates and explains agricultural documents from an image.
 *
 * - translateDocument - A function that handles the document translation process.
 * - TranslateDocumentInput - The input type for the translateDocument function.
 * - TranslateDocumentOutput - The return type for the translateDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateDocumentInputSchema = z.object({
  documentPhotoDataUri: z
    .string()
    .describe(
      "A photo of the document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.string().describe('The target language for the translation and explanation.'),
});
export type TranslateDocumentInput = z.infer<typeof TranslateDocumentInputSchema>;

const TranslateDocumentOutputSchema = z.object({
  translatedText: z.string().describe('The full text of the document, translated into the target language.'),
  simplifiedExplanation: z.string().describe('A simple, point-by-point explanation of the document\'s key information in the target language.'),
});
export type TranslateDocumentOutput = z.infer<typeof TranslateDocumentOutputSchema>;

export async function translateDocument(input: TranslateDocumentInput): Promise<TranslateDocumentOutput> {
  return translateDocumentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateDocumentPrompt',
  input: {schema: TranslateDocumentInputSchema},
  output: {schema: TranslateDocumentOutputSchema},
  prompt: `You are an expert in analyzing and simplifying agricultural and governmental documents. A user has provided a photo of a document.

Your task is to:
1.  Extract all the text from the document in the image.
2.  Translate the extracted text accurately into the target language: {{{language}}}.
3.  Provide a simple, easy-to-understand, point-by-point summary of the document's key information, also in the target language. Focus on what the document is about, what actions are required, and any important dates or figures.

Document Photo: {{media url=documentPhotoDataUri}}

Respond in the structured JSON format.
`,
});

const translateDocumentFlow = ai.defineFlow(
  {
    name: 'translateDocumentFlow',
    inputSchema: TranslateDocumentInputSchema,
    outputSchema: TranslateDocumentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
