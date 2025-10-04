"use client";

import { recommendCrops, type RecommendCropsOutput } from "@/ai/flows/recommend-crops";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, Sprout, BrainCircuit } from 'lucide-react';
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function CropRecommendationPage() {
    const { t, language } = useLanguage();
    const location = useLocation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [recommendation, setRecommendation] = useState<RecommendCropsOutput | null>(null);
    const [formData, setFormData] = useState({
        location: '',
        soilType: '',
        specificSoilCharacteristics: '',
        specificWeatherConditions: ''
    });

    useEffect(() => {
        if (location.city && location.state) {
            setFormData(prev => ({ ...prev, location: `${location.city}, ${location.state}` }));
        }
    }, [location.city, location.state]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setRecommendation(null);
        try {
            const result = await recommendCrops({
                location: formData.location,
                soilType: formData.soilType,
                specificSoilCharacteristics: formData.specificSoilCharacteristics,
                specificWeatherConditions: formData.specificWeatherConditions,
                language: language
            });
            setRecommendation(result);
        } catch (error) {
            console.error("Error getting recommendations:", error);
            toast({
              variant: "destructive",
              title: t('general.error'),
              description: t('general.tryAgain'),
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('cropRecommendation.title')}</h1>
                <p className="text-muted-foreground">{t('cropRecommendation.description')}</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{t('cropRecommendation.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="location">{t('cropRecommendation.locationLabel')}</Label>
                                <Input 
                                    id="location" 
                                    name="location"
                                    value={formData.location}
                                    onChange={handleInputChange}
                                    placeholder={location.loading ? t('cropRecommendation.locationPlaceholder') : "e.g., Nashik, Maharashtra"} 
                                    disabled={location.loading} 
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="soilType">{t('cropRecommendation.soilTypeLabel')}</Label>
                                <Input 
                                    id="soilType" 
                                    name="soilType"
                                    value={formData.soilType}
                                    onChange={handleInputChange}
                                    placeholder={t('cropRecommendation.soilTypePlaceholder')}
                                    required 
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="specificSoilCharacteristics">{t('cropRecommendation.specificSoilLabel')}</Label>
                            <Textarea 
                                id="specificSoilCharacteristics"
                                name="specificSoilCharacteristics"
                                value={formData.specificSoilCharacteristics}
                                onChange={handleInputChange}
                                placeholder={t('cropRecommendation.specificSoilPlaceholder')}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="specificWeatherConditions">{t('cropRecommendation.specificWeatherLabel')}</Label>
                            <Textarea 
                                id="specificWeatherConditions"
                                name="specificWeatherConditions"
                                value={formData.specificWeatherConditions}
                                onChange={handleInputChange} 
                                placeholder={t('cropRecommendation.specificWeatherPlaceholder')}
                            />
                        </div>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? t('cropRecommendation.gettingRecommendation') : t('cropRecommendation.getRecommendation')}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {recommendation && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Sprout className="w-5 h-5 text-primary" /> {t('cropRecommendation.recommendationTitle')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold mb-2">{t('cropRecommendation.recommendationTitle')}</h4>
                                <ReadAloudButton text={recommendation.crops.join(', ')} />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {recommendation.crops.map((crop, index) => (
                                    <div key={index} className="bg-primary/20 text-primary-foreground rounded-full px-3 py-1 text-sm font-medium">
                                        {crop}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div>
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold flex items-center gap-2 mb-2"><BrainCircuit className="w-5 h-5" /> {t('cropRecommendation.recommendationReasoning')}</h4>
                                <ReadAloudButton text={recommendation.reasoning} />
                            </div>
                            <p className="text-muted-foreground">{recommendation.reasoning}</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
