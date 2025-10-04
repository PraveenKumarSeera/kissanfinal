"use client";

import { useLanguage } from "@/hooks/use-language";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from 'next/link';

const newsItems = [
    { title: "New Monsoon Forecast Promises Good Yields", excerpt: "IMD predicts a favorable monsoon season...", source: "AgriNews Today" },
    { title: "Government Increases MSP for Kharif Crops", excerpt: "The Cabinet has approved a hike in Minimum Support Prices...", source: "PIB" },
    { title: "Organic Farming Sees 20% Growth in India", excerpt: "A new report shows a significant shift towards organic practices...", source: "The Eco Times" },
];

const schemeItems = [
    { title: "PM-KISAN Samman Nidhi", excerpt: "Financial support of ₹6,000 per year for small and marginal farmers." },
    { title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)", excerpt: "Crop insurance scheme to protect against yield losses." },
    { title: "Kisan Credit Card (KCC)", excerpt: "Provides affordable credit to farmers for their cultivation needs." },
];

export function InfoHub() {
    const { t } = useLanguage();
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.infoHub')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="news">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="news">{t('dashboard.news')}</TabsTrigger>
                        <TabsTrigger value="schemes">{t('dashboard.schemes')}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="news" className="mt-4">
                        <div className="space-y-4">
                            {newsItems.map((item, index) => (
                                <div key={index} className="p-3 rounded-lg border">
                                    <h4 className="font-semibold text-sm">{item.title}</h4>
                                    <p className="text-sm text-muted-foreground">{item.excerpt}</p>
                                    <Link href="#" className="text-xs text-primary hover:underline">{item.source}</Link>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                    <TabsContent value="schemes" className="mt-4">
                        <div className="space-y-4">
                            {schemeItems.map((item, index) => (
                                <div key={index} className="p-3 rounded-lg border">
                                    <h4 className="font-semibold text-sm">{item.title}</h4>
                                    <p className="text-sm text-muted-foreground">{item.excerpt}</p>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
