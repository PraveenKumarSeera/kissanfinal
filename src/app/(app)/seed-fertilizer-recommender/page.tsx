"use client";

import { recommendSeedAndFertilizer, type RecommendSeedAndFertilizerOutput } from "@/ai/flows/recommend-seed-and-fertilizer";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, Sprout, TestTube2, Info } from 'lucide-react';
import { useEffect, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function SeedFertilizerRecommenderPage() {
    const { t, language } = useLanguage();
    const location = useLocation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [recommendation, setRecommendation] = useState<RecommendSeedAndFertilizerOutput | null>(null);
    const [formData, setFormData] = useState({
        location: '',
        soilType: '',
        crop: ''
    });

    useEffect(() => {
        if (location.city && location.state) {
            setFormData(prev => ({ ...prev, location: `${location.city}, ${location.state}` }));
        }
    }, [location.city, location.state]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setRecommendation(null);
        try {
            const result = await recommendSeedAndFertilizer({
                location: formData.location,
                soilType: formData.soilType,
                crop: formData.crop,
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
    
    const fullRecommendationText = useMemo(() => {
        if (!recommendation) return '';
        const seedsText = recommendation.seedRecommendations.map(s => `${t('seedFertilizerRecommender.seed')}: ${s.name}. ${t('seedFertilizerRecommender.reasoning')}: ${s.reasoning}`).join('. ');
        const fertilizersText = recommendation.fertilizerRecommendations.map(f => `${t('seedFertilizerRecommender.fertilizer')}: ${f.name}. ${t('seedFertilizerRecommender.application')}: ${f.application}. ${t('seedFertilizerRecommender.reasoning')}: ${f.reasoning}`).join('. ');
        return `${t('seedFertilizerRecommender.seedRecommendations')}. ${seedsText}. ${t('seedFertilizerRecommender.fertilizerRecommendations')}. ${fertilizersText}`;
    }, [recommendation, t]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('sidebar.seedFertilizerRecommender')}</h1>
                <p className="text-muted-foreground">{t('seedFertilizerRecommender.description')}</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{t('seedFertilizerRecommender.title')}</CardTitle>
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
                                    placeholder={location.loading ? t('locationPlaceholder') : "e.g., Nashik, Maharashtra"} 
                                    disabled={location.loading}
                                    required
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
                            <Label htmlFor="crop">{t('seedFertilizerRecommender.cropLabel')}</Label>
                            <Input 
                                id="crop" 
                                name="crop"
                                value={formData.crop}
                                onChange={handleInputChange}
                                placeholder={t('seedFertilizerRecommender.cropPlaceholder')}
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
                        <div className="flex justify-between items-center">
                            <CardTitle>
                               {t('cropRecommendation.recommendationTitle')}
                            </CardTitle>
                             <ReadAloudButton text={fullRecommendationText} />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <h3 className="font-semibold flex items-center gap-2 mb-4"><Sprout className="w-5 h-5 text-primary" /> {t('seedFertilizerRecommender.seedRecommendations')}</h3>
                             <Accordion type="single" collapsible className="w-full">
                                {recommendation.seedRecommendations.map((seed, index) => (
                                    <AccordionItem value={`seed-${index}`} key={`seed-${index}`}>
                                        <AccordionTrigger className="font-medium">{seed.name}</AccordionTrigger>
                                        <AccordionContent>
                                            <p className="text-muted-foreground">{seed.reasoning}</p>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                         <div>
                            <h3 className="font-semibold flex items-center gap-2 mb-4"><TestTube2 className="w-5 h-5 text-primary" /> {t('seedFertilizerRecommender.fertilizerRecommendations')}</h3>
                             <Accordion type="single" collapsible className="w-full">
                                {recommendation.fertilizerRecommendations.map((fert, index) => (
                                    <AccordionItem value={`fert-${index}`} key={`fert-${index}`}>
                                        <AccordionTrigger className="font-medium">{fert.name}</AccordionTrigger>
                                        <AccordionContent className="space-y-4">
                                            <div>
                                                <h4 className="font-semibold text-sm mb-1">{t('seedFertilizerRecommender.application')}</h4>
                                                <p className="text-muted-foreground">{fert.application}</p>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-sm mb-1">{t('cropRecommendation.recommendationReasoning')}</h4>
                                                <p className="text-muted-foreground">{fert.reasoning}</p>
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </div>
                    </CardContent>
                    <CardFooter>
                        <p className="text-xs text-muted-foreground flex items-center gap-1"><Info className="w-3 h-3" /> {t('seedFertilizerRecommender.disclaimer')}</p>
                    </CardFooter>
                </Card>
            )}
        </div>
    );
}
