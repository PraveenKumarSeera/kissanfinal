"use client";

import { useLanguage } from "@/hooks/use-language";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const marketData = [
  { crop: 'Onion', price: '₹2,500', market: 'Nashik' },
  { crop: 'Potato', price: '₹1,800', market: 'Agra' },
  { crop: 'Tomato', price: '₹2,000', market: 'Bengaluru' },
  { crop: 'Wheat', price: '₹2,275', market: 'Ludhiana' },
  { crop: 'Paddy (Rice)', price: '₹2,183', market: 'Karnal' },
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
