'use server';

/**
 * @fileOverview This flow takes latitude and longitude as input and returns the city and state name.
 *
 * - getLocationName - A function that handles the location name retrieval process.
 * - GetLocationNameInput - The input type for the getLocationName function.
 * - GetLocationNameOutput - The return type for the getLocationName function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetLocationNameInputSchema = z.object({
  latitude: z.number().describe('The latitude of the location.'),
  longitude: z.number().describe('The longitude of the location.'),
});
export type GetLocationNameInput = z.infer<typeof GetLocationNameInputSchema>;

const GetLocationNameOutputSchema = z.object({
  city: z.string().describe('The city name.'),
  state: z.string().describe('The state name.'),
});
export type GetLocationNameOutput = z.infer<typeof GetLocationNameOutputSchema>;

export async function getLocationName(input: GetLocationNameInput): Promise<GetLocationNameOutput> {
  return getLocationNameFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getLocationNamePrompt',
  input: {schema: GetLocationNameInputSchema},
  output: {schema: GetLocationNameOutputSchema},
  prompt: `You are a geolocation expert. Given the latitude and longitude, you will determine the city and state.

Latitude: {{{latitude}}}
Longitude: {{{longitude}}}

Return the city and state in JSON format.`,
});

const getLocationNameFlow = ai.defineFlow(
  {
    name: 'getLocationNameFlow',
    inputSchema: GetLocationNameInputSchema,
    outputSchema: GetLocationNameOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
