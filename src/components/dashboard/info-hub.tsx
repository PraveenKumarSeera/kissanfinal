"use client";

import { useLanguage } from "@/hooks/use-language";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Link from 'next/link';

type InfoItem = {
    title: string;
    excerpt: string;
    source?: string;
}

export function InfoHub() {
    const { t } = useLanguage();

    const newsItems: InfoItem[] = t('dashboard.infoHub.newsItems', { returnObjects: true }) as InfoItem[];
    const schemeItems: InfoItem[] = t('dashboard.infoHub.schemeItems', { returnObjects: true }) as InfoItem[];
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.infoHub.title')}</CardTitle>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="news">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="news">{t('dashboard.infoHub.news')}</TabsTrigger>
                        <TabsTrigger value="schemes">{t('dashboard.infoHub.schemes')}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="news" className="mt-4">
                        <div className="space-y-4">
                            {newsItems.map((item, index) => (
                                <div key={index} className="p-3 rounded-lg border">
                                    <h4 className="font-semibold text-sm">{item.title}</h4>
                                    <p className="text-sm text-muted-foreground">{item.excerpt}</p>
                                    {item.source && <Link href="#" className="text-xs text-primary hover:underline">{item.source}</Link>}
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
