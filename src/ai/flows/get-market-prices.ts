'use server';

/**
 * @fileOverview A Genkit flow and tool for fetching live agricultural market prices.
 *
 * This file defines the structures, a placeholder tool, and the main flow
 * for retrieving market price data for a given state.
 *
 * - getMarketPrices - The main flow function that orchestrates fetching prices.
 * - GetMarketPricesInput - The Zod schema for the input to the flow.
 * - GetMarketPricesOutput - The Zod schema for the output of the flow.
 * - MarketPrice - A TypeScript type for a single market price entry.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Defines the schema for a single market price entry
const MarketPriceSchema = z.object({
  crop: z.string().describe('The name of the crop.'),
  price: z.number().describe('The price of the crop per quintal in INR.'),
  market: z.string().describe('The market (mandi) where the price was recorded.'),
});

export type MarketPrice = z.infer<typeof MarketPriceSchema>;

// Defines the input schema for the flow, which is the state
export const GetMarketPricesInputSchema = z.object({
  state: z.string().describe('The Indian state for which to fetch market prices (e.g., "Maharashtra").'),
});
export type GetMarketPricesInput = z.infer<typeof GetMarketPricesInputSchema>;

// Defines the output schema for the flow, which is a list of prices
export const GetMarketPricesOutputSchema = z.object({
  prices: z.array(MarketPriceSchema).describe('A list of live market prices for the specified state.'),
});
export type GetMarketPricesOutput = z.infer<typeof GetMarketPricesOutputSchema>;

// This is a placeholder dataset. In a real application, this would be replaced
// by a live API call inside the `getLiveMarketData` tool.
const allMarketData: Record<string, MarketPrice[]> = {
  'Maharashtra': [
    { crop: 'Onion', price: 2500, market: 'Nashik' },
    { crop: 'Sugarcane', price: 3150, market: 'Kolhapur' },
    { crop: 'Cotton', price: 7100, market: 'Nagpur' },
    { crop: 'Grapes', price: 6000, market: 'Sangli' },
    { crop: 'Soybean', price: 4500, market: 'Latur' },
  ],
  'Uttar Pradesh': [
    { crop: 'Wheat', price: 2275, market: 'Lucknow' },
    { crop: 'Sugarcane', price: 3400, market: 'Meerut' },
    { crop: 'Potato', price: 1800, market: 'Agra' },
    { crop: 'Paddy (Rice)', price: 2183, market: 'Varanasi' },
    { crop: 'Mango', price: 8000, market: 'Saharanpur' },
  ],
  'Karnataka': [
    { crop: 'Coffee', price: 15000, market: 'Chikmagalur' },
    { crop: 'Ragi', price: 3800, market: 'Mysuru' },
    { crop: 'Tomato', price: 2000, market: 'Bengaluru' },
    { crop: 'Maize', price: 2090, market: 'Davanagere' },
    { crop: 'Areca nut', price: 55000, market: 'Shivamogga' },
  ],
  'Punjab': [
    { crop: 'Wheat', price: 2275, market: 'Ludhiana' },
    { crop: 'Paddy (Rice)', price: 2183, market: 'Amritsar' },
    { crop: 'Cotton', price: 7000, market: 'Bathinda' },
    { crop: 'Maize', price: 2100, market: 'Hoshiarpur' },
  ],
  'Default': [
    { crop: 'Onion', price: 2500, market: 'Nashik' },
    { crop: 'Potato', price: 1800, market: 'Agra' },
    { crop: 'Tomato', price: 2000, market: 'Bengaluru' },
    { crop: 'Wheat', price: 2275, market: 'Ludhiana' },
    { crop: 'Paddy (Rice)', price: 2183, market: 'Karnal' },
  ]
};


/**
 * A Genkit tool to fetch live market data.
 *
 * @important This is a placeholder. In a real-world scenario, this tool would
 * make an API call to a service like data.gov.in or a private data provider
 * to get real-time market information.
 */
const getLiveMarketData = ai.defineTool(
  {
    name: 'getLiveMarketData',
    description: 'Fetches live agricultural market prices for a given Indian state.',
    inputSchema: GetMarketPricesInputSchema,
    outputSchema: GetMarketPricesOutputSchema,
  },
  async ({ state }) => {
    //
    // TODO: Replace this mock data with a real API call.
    // For example:
    // const response = await fetch(`https://api.example.com/market-prices?state=${state}`);
    // const data = await response.json();
    // return { prices: data };
    //

    // Simulating an API call with a delay
    await new Promise(resolve => setTimeout(resolve, 500));

    const stateData = allMarketData[state] || allMarketData['Default'];
    return { prices: stateData };
  }
);


/**
 * The main flow for getting market prices.
 * This flow uses the `getLiveMarketData` tool to fetch the data.
 */
const getMarketPricesFlow = ai.defineFlow(
  {
    name: 'getMarketPricesFlow',
    inputSchema: GetMarketPricesInputSchema,
    outputSchema: GetMarketPricesOutputSchema,
  },
  async (input) => {
    // The AI will decide to use the `getLiveMarketData` tool based on the prompt
    // and the tool's description. Here, we call it directly for simplicity as
    // this flow's only purpose is to get prices.
    const liveData = await getLiveMarketData(input);
    return liveData;
  }
);

/**
 * Exported wrapper function to be called from the frontend.
 */
export async function getMarketPrices(input: GetMarketPricesInput): Promise<GetMarketPricesOutput> {
  return getMarketPricesFlow(input);
}
