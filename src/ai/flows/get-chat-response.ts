// src/ai/flows/get-chat-response.ts
'use server';

/**
 * @fileOverview An AI chat agent that supports voice input via Speech-to-Text.
 *
 * - getChatResponse - A function that handles the chat process, converting speech to text if necessary.
 * - GetChatResponseInput - The input type for the getChatResponse function, allowing text or audio.
 * - GetChatResponseOutput - The return type for the getChatResponse function, containing the AI's response.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetChatResponseInputSchema = z.object({
  text: z.string().optional().describe('The user input text.'),
  audioDataUri: z
    .string()
    .optional()
    .describe(
      'The user input audio as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' 
    ),
  language: z.string().describe('The language for the response.'),
});
export type GetChatResponseInput = z.infer<typeof GetChatResponseInputSchema>;

const GetChatResponseOutputSchema = z.object({
  response: z.string().describe('The AI assistant\'s response.'),
});
export type GetChatResponseOutput = z.infer<typeof GetChatResponseOutputSchema>;

export async function getChatResponse(input: GetChatResponseInput): Promise<GetChatResponseOutput> {
  return getChatResponseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getChatResponsePrompt',
  input: {schema: GetChatResponseInputSchema},
  output: {schema: GetChatResponseOutputSchema},
  prompt: `You are a helpful AI assistant for farmers. Answer their questions clearly and concisely.

Respond in the language: {{{language}}}

{% if audioDataUri %}
User audio: {{media url=audioDataUri}}
{% else %}
User: {{{text}}}
{% endif %}`,
});

const getChatResponseFlow = ai.defineFlow(
  {
    name: 'getChatResponseFlow',
    inputSchema: GetChatResponseInputSchema,
    outputSchema: GetChatResponseOutputSchema,
  },
  async input => {
    let inputText = input.text;

    // If audio is provided, transcribe it to text first.
    if (input.audioDataUri) {
      const {text} = await ai.generate({
        model: 'googleai/whisper-1',
        prompt: [{media: {url: input.audioDataUri}}],
      });
      inputText = text;
    }

    // If no text is available after processing audio, return a default message.
    if (!inputText) {
      return {response: 'Please provide a text or audio input.'};
    }

    const {output} = await prompt({...input, text: inputText});
    return output!;
  }
);
