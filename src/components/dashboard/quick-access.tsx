"use client";

import { useLanguage } from "@/hooks/use-language";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Sprout, Leaf, FileScan, Store, Bean } from 'lucide-react';
import type { NavItem } from "@/lib/types";

export function QuickAccess() {
    const { t } = useLanguage();

    const items: NavItem[] = [
        { title: t('sidebar.cropRecommendation'), href: '/crop-recommendation', icon: Sprout },
        { title: t('sidebar.diseaseDetection'), href: '/disease-detection', icon: Leaf },
        { title: t('sidebar.soilAnalysis'), href: '/soil-analysis', icon: FileScan },
        { title: t('sidebar.seedFertilizerRecommender'), href: '/seed-fertilizer-recommender', icon: Bean },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.quickAccess')}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {items.map((item) => (
                        <Link href={item.href} key={item.href}>
                            <Card className="hover:bg-accent/50 transition-colors text-center flex flex-col items-center justify-center p-4 h-full">
                                <item.icon className="w-8 h-8 mb-2 text-primary" />
                                <p className="text-sm font-medium">{item.title}</p>
                            </Card>
                        </Link>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
