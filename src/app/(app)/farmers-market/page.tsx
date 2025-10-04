"use client";

import { useState } from "react";
import { generateProduceListing } from "@/ai/flows/generate-produce-listing";
import { useLanguage } from "@/hooks/use-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, Sparkles } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

export default function FarmersMarketPage() {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        produceName: '',
        variety: '',
        quantity: '',
        price: '',
        location: '',
        qualityDetails: '',
        title: '',
        description: ''
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleGenerate = async () => {
        const requiredFields = ['produceName', 'variety', 'quantity', 'price', 'location', 'qualityDetails'];
        const missingField = requiredFields.find(field => !formData[field as keyof typeof formData]);

        if (missingField) {
            toast({
                variant: "destructive",
                title: "Missing Information",
                description: `Please fill out the '${missingField}' field before generating.`,
            });
            return;
        }

        setIsGenerating(true);
        try {
            const result = await generateProduceListing({
                produceName: formData.produceName,
                variety: formData.variety,
                quantity: formData.quantity,
                price: formData.price,
                location: formData.location,
                qualityDetails: formData.qualityDetails,
                language: language
            });
            setFormData(prev => ({
                ...prev,
                title: result.title,
                description: result.description
            }));
        } catch (error) {
            console.error("Error generating listing:", error);
            toast({
              variant: "destructive",
              title: t('general.error'),
              description: t('general.tryAgain'),
            });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate submission
        setTimeout(() => {
            toast({
                title: "Listing Submitted!",
                description: "Your produce is now listed on the market.",
            });
            setIsSubmitting(false);
        }, 1500);
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('farmersMarket.title')}</h1>
                <p className="text-muted-foreground">{t('farmersMarket.description')}</p>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle>{t('farmersMarket.createListing')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="produceName">{t('farmersMarket.produceNameLabel')}</Label>
                                <Input id="produceName" name="produceName" value={formData.produceName} onChange={handleInputChange} placeholder={t('farmersMarket.produceNamePlaceholder')} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="variety">{t('farmersMarket.varietyLabel')}</Label>
                                <Input id="variety" name="variety" value={formData.variety} onChange={handleInputChange} placeholder={t('farmersMarket.varietyPlaceholder')} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="quantity">{t('farmersMarket.quantityLabel')}</Label>
                                <Input id="quantity" name="quantity" value={formData.quantity} onChange={handleInputChange} placeholder={t('farmersMarket.quantityPlaceholder')} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="price">{t('farmersMarket.priceLabel')}</Label>
                                <Input id="price" name="price" value={formData.price} onChange={handleInputChange} placeholder={t('farmersMarket.pricePlaceholder')} required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="location">{t('farmersMarket.locationLabel')}</Label>
                            <Input id="location" name="location" value={formData.location} onChange={handleInputChange} placeholder={t('farmersMarket.locationPlaceholder')} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="qualityDetails">{t('farmersMarket.qualityLabel')}</Label>
                            <Textarea id="qualityDetails" name="qualityDetails" value={formData.qualityDetails} onChange={handleInputChange} placeholder={t('farmersMarket.qualityPlaceholder')} required />
                        </div>

                        <div className="border-t pt-4 space-y-4">
                             <div className="flex justify-end">
                                <Button type="button" variant="outline" onClick={handleGenerate} disabled={isGenerating}>
                                    {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                    {isGenerating ? t('farmersMarket.generating') : t('farmersMarket.generateWithAI')}
                                </Button>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="title">{t('farmersMarket.listingTitleLabel')}</Label>
                                    {formData.title && <ReadAloudButton text={formData.title} />}
                                </div>
                                <Input id="title" name="title" value={formData.title} onChange={handleInputChange} placeholder="AI-generated title will appear here" required />
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="description">{t('farmersMarket.listingDescriptionLabel')}</Label>
                                    {formData.description && <ReadAloudButton text={formData.description} />}
                                </div>
                                <Textarea id="description" name="description" value={formData.description} onChange={handleInputChange} placeholder="AI-generated description will appear here" rows={5} required />
                            </div>
                        </div>

                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isSubmitting ? t('farmersMarket.submitting') : t('farmersMarket.submitListing')}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
