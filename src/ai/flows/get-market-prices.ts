'use server';

/**
 * @fileOverview A Genkit flow and tool for fetching live agricultural market prices.
 *
 * This file defines the structures, a placeholder tool, and the main flow
 * for retrieving market price data for a given state.
 *
 * - getMarketPrices - The main flow function that orchestrates fetching prices.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { GetMarketPricesInputSchema, GetMarketPricesOutputSchema, GetMarketPricesInput, GetMarketPricesOutput, MarketPrice } from '@/ai/types';


// This is a placeholder dataset. In a real application, this would be replaced
// by a live API call inside the `getLiveMarketData` tool.
const allMarketData: Record<string, MarketPrice[]> = {
  'Maharashtra': [
    { crop: 'Onion', price: 2500, market: 'Nashik' },
    { crop: 'Tomato', price: 1800, market: 'Pune' },
    { crop: 'Sugarcane', price: 3150, market: 'Kolhapur' },
    { crop: 'Cotton', price: 7100, market: 'Nagpur' },
    { crop: 'Grapes', price: 6000, market: 'Sangli' },
    { crop: 'Soybean', price: 4500, market: 'Latur' },
    { crop: 'Spinach', price: 1200, market: 'Mumbai' },
    { crop: 'Cauliflower', price: 1500, market: 'Aurangabad' },
  ],
  'Uttar Pradesh': [
    { crop: 'Wheat', price: 2275, market: 'Lucknow' },
    { crop: 'Sugarcane', price: 3400, market: 'Meerut' },
    { crop: 'Potato', price: 1800, market: 'Agra' },
    { crop: 'Paddy (Rice)', price: 2183, market: 'Varanasi' },
    { crop: 'Mango', price: 8000, market: 'Saharanpur' },
    { crop: 'Cauliflower', price: 1400, market: 'Kanpur' },
    { crop: 'Tomato', price: 1700, market: 'Prayagraj' },
  ],
  'Karnataka': [
    { crop: 'Coffee', price: 15000, market: 'Chikmagalur' },
    { crop: 'Ragi', price: 3800, market: 'Mysuru' },
    { crop: 'Tomato', price: 2000, market: 'Bengaluru' },
    { crop: 'Maize', price: 2090, market: 'Davanagere' },
    { crop: 'Areca nut', price: 55000, market: 'Shivamogga' },
    { crop: 'Onion', price: 2600, market: 'Hubli' },
    { crop: 'Potato', price: 1900, market: 'Kolar' },
  ],
  'Punjab': [
    { crop: 'Wheat', price: 2275, market: 'Ludhiana' },
    { crop: 'Paddy (Rice)', price: 2183, market: 'Amritsar' },
    { crop: 'Cotton', price: 7000, market: 'Bathinda' },
    { crop: 'Maize', price: 2100, market: 'Hoshiarpur' },
    { crop: 'Potato', price: 1600, market: 'Jalandhar' },
    { crop: 'Cauliflower', price: 1300, market: 'Patiala' },
  ],
  'Default': [
    { crop: 'Onion', price: 2500, market: 'Nashik' },
    { crop: 'Potato', price: 1800, market: 'Agra' },
    { crop: 'Tomato', price: 2000, market: 'Bengaluru' },
    { crop: 'Wheat', price: 2275, market: 'Ludhiana' },
    { crop: 'Paddy (Rice)', price: 2183, market: 'Karnal' },
    { crop: 'Spinach', price: 1100, market: 'Delhi' },
    { crop: 'Cauliflower', price: 1450, market: 'Jaipur' },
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
