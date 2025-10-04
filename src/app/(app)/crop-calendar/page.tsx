"use client";

import { getCropCalendar, type GetCropCalendarOutput } from "@/ai/flows/get-crop-calendar";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, CalendarDays } from 'lucide-react';
import { useEffect, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";

export default function CropCalendarPage() {
    const { t, language } = useLanguage();
    const location = useLocation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [calendar, setCalendar] = useState<GetCropCalendarOutput | null>(null);
    const [formData, setFormData] = useState({
        region: '',
        crop: ''
    });

    useEffect(() => {
        if (location.city && location.state) {
            setFormData(prev => ({ ...prev, region: `${location.city}, ${location.state}` }));
        }
    }, [location.city, location.state]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setCalendar(null);
        try {
            const result = await getCropCalendar({
                region: formData.region,
                crop: formData.crop,
                language: language
            });
            setCalendar(result);
        } catch (error) {
            console.error("Error getting crop calendar:", error);
            toast({
              variant: "destructive",
              title: t('general.error'),
              description: t('general.tryAgain'),
            });
        } finally {
            setIsLoading(false);
        }
    };

    const fullCalendarText = useMemo(() => {
      if (!calendar) return '';
      return calendar.calendar.map(entry => `${entry.activity} on ${entry.date}: ${entry.notes}`).join('. ');
    }, [calendar]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('sidebar.cropCalendar')}</h1>
                <p className="text-muted-foreground">{t('cropCalendar.description')}</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{t('cropCalendar.generateTitle')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="region">{t('cropCalendar.regionLabel')}</Label>
                                <Input 
                                    id="region" 
                                    name="region"
                                    value={formData.region}
                                    onChange={handleInputChange}
                                    placeholder={location.loading ? t('locationPlaceholder') : "e.g., Nashik, Maharashtra"} 
                                    disabled={location.loading}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="crop">{t('cropCalendar.cropLabel')}</Label>
                                <Input 
                                    id="crop" 
                                    name="crop"
                                    value={formData.crop}
                                    onChange={handleInputChange}
                                    placeholder={t('cropCalendar.cropPlaceholder')}
                                    required 
                                />
                            </div>
                        </div>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? t('cropCalendar.generating') : t('cropCalendar.generateButton')}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {calendar && (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle className="flex items-center gap-2">
                                <CalendarDays className="w-5 h-5 text-primary" /> {t('cropCalendar.calendarFor')} {formData.crop}
                            </CardTitle>
                             <ReadAloudButton text={fullCalendarText} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t('cropCalendar.activity')}</TableHead>
                                    <TableHead>{t('cropCalendar.date')}</TableHead>
                                    <TableHead>{t('cropCalendar.notes')}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {calendar.calendar.map((entry, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{entry.activity}</TableCell>
                                    <TableCell>{entry.date}</TableCell>
                                    <TableCell>{entry.notes}</TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
