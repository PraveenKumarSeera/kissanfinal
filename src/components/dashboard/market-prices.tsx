"use client";

import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useState, useEffect }veo-3.0-generate-preview from "react";

type MarketData = {
  crop: string;
  price: string;
  market: string;
  state: string;
};

const allMarketData: MarketData[] = [
  // Maharashtra
  { crop: 'Onion', price: '₹2,500', market: 'Nashik', state: 'Maharashtra' },
  { crop: 'Sugarcane', price: '₹3,150', market: 'Kolhapur', state: 'Maharashtra' },
  { crop: 'Cotton', price: '₹7,100', market: 'Nagpur', state: 'Maharashtra' },
  { crop: 'Grapes', price: '₹6,000', market: 'Sangli', state: 'Maharashtra' },
  { crop: 'Soybean', price: '₹4,500', market: 'Latur', state: 'Maharashtra' },

  // Uttar Pradesh
  { crop: 'Wheat', price: '₹2,275', market: 'Lucknow', state: 'Uttar Pradesh' },
  { crop: 'Sugarcane', price: '₹3,400', market: 'Meerut', state: 'Uttar Pradesh' },
  { crop: 'Potato', price: '₹1,800', market: 'Agra', state: 'Uttar Pradesh' },
  { crop: 'Paddy (Rice)', price: '₹2,183', market: 'Varanasi', state: 'Uttar Pradesh' },
  { crop: 'Mango', price: '₹8,000', market: 'Saharanpur', state: 'Uttar Pradesh' },

  // Karnataka
  { crop: 'Coffee', price: '₹15,000', market: 'Chikmagalur', state: 'Karnataka' },
  { crop: 'Ragi', price: '₹3,800', market: 'Mysuru', state: 'Karnataka' },
  { crop: 'Tomato', price: '₹2,000', market: 'Bengaluru', state: 'Karnataka' },
  { crop: 'Maize', price: '₹2,090', market: 'Davanagere', state: 'Karnataka' },
  { crop: 'Areca nut', price: '₹55,000', market: 'Shivamogga', state: 'Karnataka' },
  
  // Punjab
  { crop: 'Wheat', price: '₹2,275', market: 'Ludhiana', state: 'Punjab' },
  { crop: 'Paddy (Rice)', price: '₹2,183', market: 'Amritsar', state: 'Punjab' },
  { crop: 'Cotton', price: '₹7,000', market: 'Bathinda', state: 'Punjab' },
  { crop: 'Maize', price: '₹2,100', market: 'Hoshiarpur', state: 'Punjab' },
  
  // Default/All India
  { crop: 'Onion', price: '₹2,500', market: 'Nashik', state: 'All' },
  { crop: 'Potato', price: '₹1,800', market: 'Agra', state: 'All' },
  { crop: 'Tomato', price: '₹2,000', market: 'Bengaluru', state: 'All' },
  { crop: 'Wheat', price: '₹2,275', market: 'Ludhiana', state: 'All' },
  { crop: 'Paddy (Rice)', price: '₹2,183', market: 'Karnal', state: 'All' },
];


export function MarketPrices() {
    const { t } = useLanguage();
    const location = useLocation();
    const [marketData, setMarketData] = useState<MarketData[]>([]);

    useEffect(() => {
        if (location.state) {
            const stateSpecificData = allMarketData.filter(item => item.state === location.state);
            if (stateSpecificData.length > 0) {
                setMarketData(stateSpecificData);
            } else {
                setMarketData(allMarketData.filter(item => item.state === 'All'));
            }
        } else {
             setMarketData(allMarketData.filter(item => item.state === 'All'));
        }
    }, [location.state]);
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>{t('dashboard.marketPrices')} {location.state && `- ${location.state}`}</CardTitle>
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
                        <TableRow key={`${item.crop}-${item.market}`}>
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
