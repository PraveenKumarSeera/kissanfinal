"use client";

import { useLanguage } from '@/hooks/use-language';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Thermometer, Droplets, Wind, CloudSun, Leaf, Lightbulb } from 'lucide-react';
import { QuickAccess } from '@/components/dashboard/quick-access';
import { LiveMarketPrices } from '@/components/dashboard/live-market-prices';
import { InfoHub } from '@/components/dashboard/info-hub';

export default function DashboardPage() {
  const { t } = useLanguage();

  return (
    <div className="flex-1 space-y-4">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">{t('appName')}</h1>
        <p className="text-muted-foreground">{t('dashboard.welcome')}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.temperature')}</CardTitle>
            <Thermometer className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">31°C</div>
            <p className="text-xs text-muted-foreground">{t('dashboard.condition')}: Sunny</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.humidity')}</CardTitle>
            <Droplets className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">78%</div>
            <p className="text-xs text-muted-foreground">High humidity</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.windSpeed')}</CardTitle>
            <Wind className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12 km/h</div>
            <p className="text-xs text-muted-foreground">Gentle breeze</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('dashboard.weather')}</CardTitle>
            <CloudSun className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Clear</div>
            <p className="text-xs text-muted-foreground">Next 24 hours</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
          <Alert>
              <Leaf className="h-4 w-4" />
              <AlertTitle>{t('dashboard.diseaseForecast')}</AlertTitle>
              <AlertDescription>{t('dashboard.diseaseForecastDesc')}</AlertDescription>
          </Alert>
          <Alert>
              <Lightbulb className="h-4 w-4" />
              <AlertTitle>{t('dashboard.dailyTip')}</AlertTitle>
              <AlertDescription>
                Consider using neem oil as a natural pesticide. It's effective against a wide range of pests and is safe for the environment.
              </AlertDescription>
          </Alert>
      </div>
      
      <QuickAccess />

      <div className="grid gap-4 lg:grid-cols-2">
        <LiveMarketPrices />
        <InfoHub />
      </div>
    </div>
  );
}
