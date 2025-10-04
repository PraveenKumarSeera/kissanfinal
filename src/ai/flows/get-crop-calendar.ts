'use server';
/**
 * @fileOverview Generates a crop calendar with personalized reminders.
 *
 * - getCropCalendar - A function that handles the crop calendar generation process.
 * - GetCropCalendarInput - The input type for the getCropCalendar function.
 * - GetCropCalendarOutput - The return type for the getCropCalendar function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GetCropCalendarInputSchema = z.object({
  crop: z.string().describe('The crop for which to generate the calendar.'),
  region: z.string().describe('The region where the crop is being grown.'),
  language: z.string().describe('The language for the response.'),
});
export type GetCropCalendarInput = z.infer<typeof GetCropCalendarInputSchema>;

const CalendarEntrySchema = z.object({
    activity: z.string().describe('The farming activity (e.g., Sowing, Fertilizing, Harvesting).'),
    date: z.string().describe('The recommended date or date range for the activity.'),
    notes: z.string().describe('Additional notes or instructions for the activity.'),
});

const GetCropCalendarOutputSchema = z.object({
  calendar: z.array(CalendarEntrySchema).describe('A list of calendar entries for the crop.'),
});
export type GetCropCalendarOutput = z.infer<typeof GetCropCalendarOutputSchema>;

export async function getCropCalendar(input: GetCropCalendarInput): Promise<GetCropCalendarOutput> {
  return getCropCalendarFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getCropCalendarPrompt',
  input: {schema: GetCropCalendarInputSchema},
  output: {schema: GetCropCalendarOutputSchema},
  prompt: `You are an expert agricultural planner. A farmer has provided a crop and their region. Generate a personalized calendar with reminders for sowing, fertilizing, and harvesting.

Respond in the language: {{{language}}}

Crop: {{{crop}}}
Region: {{{region}}}

Provide a schedule of key activities. For each activity, specify the recommended date/date range and any important notes.
`,
});

const getCropCalendarFlow = ai.defineFlow(
  {
    name: 'getCropCalendarFlow',
    inputSchema: GetCropCalendarInputSchema,
    outputSchema: GetCropCalendarOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
