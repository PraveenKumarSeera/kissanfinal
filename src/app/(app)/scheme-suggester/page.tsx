"use client";

import { suggestGovernmentSchemes, type SuggestGovernmentSchemesOutput } from "@/ai/flows/suggest-government-schemes";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, Landmark, Info, Link as LinkIcon, Hand, Files } from 'lucide-react';
import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


export default function SchemeSuggesterPage() {
    const { t, language } = useLanguage();
    const location = useLocation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<SuggestGovernmentSchemesOutput | null>(null);
    const [formData, setFormData] = useState({
        cropType: '',
        location: '',
        farmSize: '',
        irrigationType: '',
        purpose: ''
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
    
    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({...prev, [name]: value}));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);
        try {
            const schemesResult = await suggestGovernmentSchemes({ ...formData, language });
            setResult(schemesResult);
        } catch (error) {
            console.error("Error getting scheme suggestions:", error);
            toast({
              variant: "destructive",
              title: t('general.error'),
              description: t('general.tryAgain'),
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const fullResultText = useMemo(() => {
        if (!result) return '';
        return result.schemes.map(s => `${t('schemeSuggester.schemeName')}: ${s.schemeName}. ${t('schemeSuggester.benefits')}: ${s.benefits}. ${t('schemeSuggester.eligibility')}: ${s.eligibility}. ${t('schemeSuggester.requiredDocuments')}: ${s.requiredDocuments.join(', ')}. ${t('schemeSuggester.howToApply')}: ${s.howToApply}.`).join('. ');
    }, [result, t]);

    const irrigationTypes = [t('schemeSuggester.irrigationTypes.drip'), t('schemeSuggester.irrigationTypes.sprinkler'), t('schemeSuggester.irrigationTypes.manual')];
    const purposes = [t('schemeSuggester.purposes.loan'), t('schemeSuggester.purposes.subsidy'), t('schemeSuggester.purposes.insurance'), t('schemeSuggester.purposes.machinery')];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('sidebar.schemeSuggester')}</h1>
                <p className="text-muted-foreground">{t('schemeSuggester.description')}</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{t('schemeSuggester.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="location">{t('cropRecommendation.locationLabel')}</Label>
                                <Input id="location" name="location" value={formData.location} onChange={handleInputChange} placeholder={location.loading ? t('locationPlaceholder') : "e.g., Nashik, Maharashtra"} disabled={location.loading} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="farmSize">{t('schemeSuggester.farmSizeLabel')}</Label>
                                <Input id="farmSize" name="farmSize" value={formData.farmSize} onChange={handleInputChange} placeholder={t('schemeSuggester.farmSizePlaceholder')} required />
                            </div>
                           <div className="space-y-2">
                                <Label htmlFor="cropType">{t('schemeSuggester.cropTypeLabel')}</Label>
                                <Input id="cropType" name="cropType" value={formData.cropType} onChange={handleInputChange} placeholder={t('schemeSuggester.cropTypePlaceholder')} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="irrigationType">{t('schemeSuggester.irrigationTypeLabel')}</Label>
                                <Select onValueChange={(value) => handleSelectChange('irrigationType', value)} name="irrigationType" required>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('schemeSuggester.irrigationTypePlaceholder')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {irrigationTypes.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="purpose">{t('schemeSuggester.purposeLabel')}</Label>
                                <Select onValueChange={(value) => handleSelectChange('purpose', value)} name="purpose" required>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('schemeSuggester.purposePlaceholder')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {purposes.map(purpose => <SelectItem key={purpose} value={purpose}>{purpose}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? t('schemeSuggester.findingSchemes') : t('schemeSuggester.findSchemes')}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {result && (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>{t('schemeSuggester.suggestedSchemes')}</CardTitle>
                             <ReadAloudButton text={fullResultText} />
                        </div>
                    </CardHeader>
                    <CardContent>
                         <Accordion type="single" collapsible className="w-full" defaultValue="scheme-0">
                            {result.schemes.map((scheme, index) => (
                                <AccordionItem value={`scheme-${index}`} key={`scheme-${index}`}>
                                    <AccordionTrigger className="font-semibold text-lg">{scheme.schemeName}</AccordionTrigger>
                                    <AccordionContent className="space-y-4 pt-2">
                                        <div className="space-y-1">
                                            <h4 className="font-semibold">{t('schemeSuggester.benefits')}</h4>
                                            <p className="text-muted-foreground">{scheme.benefits}</p>
                                        </div>
                                         <div className="space-y-1">
                                            <h4 className="font-semibold">{t('schemeSuggester.eligibility')}</h4>
                                            <p className="text-muted-foreground">{scheme.eligibility}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="font-semibold flex items-center gap-2"><Files className="w-4 h-4" />{t('schemeSuggester.requiredDocuments')}</h4>
                                            <ul className="list-disc list-inside text-muted-foreground">
                                                {scheme.requiredDocuments.map((doc, i) => <li key={i}>{doc}</li>)}
                                            </ul>
                                        </div>
                                        <div className="space-y-1">
                                            <h4 className="font-semibold flex items-center gap-2"><Hand className="w-4 h-4"/>{t('schemeSuggester.howToApply')}</h4>
                                            <p className="text-muted-foreground">{scheme.howToApply}</p>
                                        </div>
                                        {scheme.applicationLink && (
                                            <Button asChild variant="link" className="p-0 h-auto">
                                                <Link href={scheme.applicationLink} target="_blank" rel="noopener noreferrer">
                                                    <LinkIcon className="mr-2 h-4 w-4" />
                                                    {t('schemeSuggester.applicationLink')}
                                                </Link>
                                            </Button>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
