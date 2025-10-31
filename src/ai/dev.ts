'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-produce-listing.ts';
import '@/ai/flows/recommend-crops.ts';
import '@/ai/flows/get-chat-response.ts';
import '@/ai/flows/diagnose-plant-disease-from-image.ts';
import '@/ai/flows/get-location-name.ts';
import '@/ai/flows/analyze-soil-and-recommend-crops-from-image.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/get-crop-calendar.ts';
import '@/ai/flows/recommend-seed-and-fertilizer.ts';
import '@/ai/flows/suggest-government-schemes.ts';
import '@/ai/flows/predict-profit-and-risk.ts';
import '@/ai/flows/translate-document.ts';
import '@/ai/flows/get-market-prices.ts';
