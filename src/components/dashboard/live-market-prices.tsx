"use client";

import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { getMarketPrices } from "@/ai/flows/get-market-prices";
import { MarketPrice } from "@/ai/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";

export function LiveMarketPrices() {
    const { t } = useLanguage();
    const location = useLocation();
    const [marketData, setMarketData] = useState<MarketPrice[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchMarketData = async () => {
            if (location.loading) return; // Wait for location to be available

            setIsLoading(true);
            setError(null);

            try {
                // Use the detected state, or default to a common one if not available.
                const stateToFetch = location.state || 'Maharashtra';
                const prices = await getMarketPrices({ state: stateToFetch });
                setMarketData(prices.prices);
            } catch (e) {
                console.error("Error fetching market prices:", e);
                setError(t('general.tryAgain'));
            } finally {
                setIsLoading(false);
            }
        };

        fetchMarketData();
    }, [location.state, location.loading, t]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.marketPrices')} {location.state && `- ${location.state}`}</CardTitle>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                     <div className="space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                     </div>
                ) : error ? (
                    <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle>{t('general.error')}</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t('dashboard.crop')}</TableHead>
                                <TableHead>{t('dashboard.price')}</TableHead>
                                <TableHead className="text-right">{t('dashboard.market')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {marketData.map((item) => (
                            <TableRow key={`${item.crop}-${item.market}`}>
                                <TableCell className="font-medium">{item.crop}</TableCell>
                                <TableCell>₹{item.price.toLocaleString('en-IN')}</TableCell>
                                <TableCell className="text-right">{item.market}</TableCell>
                            </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
