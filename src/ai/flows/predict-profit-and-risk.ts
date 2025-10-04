'use server';
/**
 * @fileOverview Predicts profit and analyzes risk for a given crop and conditions.
 *
 * - predictProfitAndRisk - A function that handles the profit and risk prediction process.
 * - PredictProfitAndRiskInput - The input type for the predictProfitAndRisk function.
 * - PredictProfitAndRiskOutput - The return type for the predictProfitAndRisk function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictProfitAndRiskInputSchema = z.object({
  crop: z.string().describe('The crop being planted.'),
  region: z.string().describe('The geographical region of the farm.'),
  soilFertility: z.string().describe('The fertility level of the soil (e.g., High, Medium, Low).'),
  estimatedCost: z.string().describe('The estimated cost of cultivation per acre/hectare.'),
  marketTrend: z.string().describe('The current or expected market trend for the crop (e.g., High demand, Stable, Low prices expected).'),
  language: z.string().describe('The language for the response.'),
});
export type PredictProfitAndRiskInput = z.infer<typeof PredictProfitAndRiskInputSchema>;

const PredictProfitAndRiskOutputSchema = z.object({
  profitPrediction: z.object({
    bestCase: z.string().describe('The best-case scenario for profit per unit of land.'),
    worstCase: z.string().describe('The worst-case scenario for profit per unit of land.'),
    mostLikely: z.string().describe('The most likely profit scenario per unit of land.'),
  }),
  riskAnalysis: z.object({
    riskLevel: z.enum(['Low', 'Medium', 'High']).describe('The overall risk level.'),
    riskFactors: z.array(z.string()).describe('A list of key risk factors.'),
  }),
  recommendations: z.string().describe('Actionable recommendations to mitigate risks and improve profitability.'),
});
export type PredictProfitAndRiskOutput = z.infer<typeof PredictProfitAndRiskOutputSchema>;


export async function predictProfitAndRisk(input: PredictProfitAndRiskInput): Promise<PredictProfitAndRiskOutput> {
  return predictProfitAndRiskFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictProfitAndRiskPrompt',
  input: {schema: PredictProfitAndRiskInputSchema},
  output: {schema: PredictProfitAndRiskOutputSchema},
  prompt: `You are an expert agricultural economist and risk analyst. A farmer wants to understand the potential profit and risks before planting a crop.

Respond in the language: {{{language}}}

Farmer's Input:
Crop: {{{crop}}}
Region: {{{region}}}
Soil Fertility: {{{soilFertility}}}
Estimated Cost of Cultivation: {{{estimatedCost}}}
Market Trend: {{{marketTrend}}}

Based on this, provide a detailed analysis including:
1.  **Profit Prediction:** Best case, worst case, and most likely profit scenarios.
2.  **Risk Analysis:** An overall risk level (Low, Medium, High) and a list of the primary risk factors (e.g., weather events, price volatility, pest outbreaks).
3.  **Recommendations:** Actionable advice on how to mitigate these risks.

Provide the output in a structured JSON format.
`,
});

const predictProfitAndRiskFlow = ai.defineFlow(
  {
    name: 'predictProfitAndRiskFlow',
    inputSchema: PredictProfitAndRiskInputSchema,
    outputSchema: PredictProfitAndRiskOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
