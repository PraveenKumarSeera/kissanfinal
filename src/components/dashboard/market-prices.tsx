"use client";

import { useLanguage } from "@/hooks/use-language";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const marketData = [
  { crop: 'Wheat', price: '₹2,275', market: 'Delhi' },
  { crop: 'Rice (Basmati)', price: '₹3,800', market: 'Punjab' },
  { crop: 'Cotton', price: '₹7,100', market: 'Gujarat' },
  { crop: 'Soybean', price: '₹4,500', market: 'Maharashtra' },
  { crop: 'Tomato', price: '₹1,500', market: 'Karnataka' },
];


export function MarketPrices() {
    const { t } = useLanguage();
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.marketPrices')}</CardTitle>
            </CardHeader>
            <CardContent>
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
                        <TableRow key={item.crop}>
                            <TableCell className="font-medium">{item.crop}</TableCell>
                            <TableCell>{item.price}</TableCell>
                            <TableCell className="text-right">{item.market}</TableCell>
                        </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
