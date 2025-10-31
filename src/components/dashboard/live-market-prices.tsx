"use client";

import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { getMarketPrices } from "@/ai/flows/get-market-prices";
import { MarketPrice } from "@/ai/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { useState, useEffect, useMemo } from "react";
import { AlertCircle, Search } from "lucide-react";

export function LiveMarketPrices() {
    const { t } = useLanguage();
    const location = useLocation();
    const [marketData, setMarketData] = useState<MarketPrice[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchMarketData = async () => {
            if (location.loading) return; 

            setIsLoading(true);
            setError(null);

            try {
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

    const filteredMarketData = useMemo(() => {
        if (!searchTerm) return marketData;
        return marketData.filter(item =>
            item.crop.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [marketData, searchTerm]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.marketPrices')} {location.state && `- ${location.state}`}</CardTitle>
                <div className="relative mt-2">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder={t('dashboard.searchCrop', 'Search for a crop...')}
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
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
                            {filteredMarketData.map((item) => (
                            <TableRow key={`${item.crop}-${item.market}`}>
                                <TableCell className="font-medium">{item.crop}</TableCell>
                                <TableCell>₹{item.price.toLocaleString('en-IN')}</TableCell>
                                <TableCell className="text-right">{item.market}</TableCell>
                            </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
                 { !isLoading && !error && filteredMarketData.length === 0 && (
                    <div className="text-center p-4 text-muted-foreground">
                        No crops found matching your search.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
