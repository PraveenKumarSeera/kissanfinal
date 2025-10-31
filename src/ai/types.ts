import { z } from 'genkit';

// Defines the schema for a single market price entry
export const MarketPriceSchema = z.object({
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
