"use client";

import { predictProfitAndRisk, type PredictProfitAndRiskOutput } from "@/ai/flows/predict-profit-and-risk";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "@/hooks/use-location";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, DollarSign, TrendingUp, TrendingDown, Shield, ChevronsRight, Lightbulb } from 'lucide-react';
import { useEffect, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function ProfitPredictorPage() {
    const { t, language } = useLanguage();
    const location = useLocation();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<PredictProfitAndRiskOutput | null>(null);
    const [formData, setFormData] = useState({
        region: '',
        crop: '',
        soilFertility: '',
        estimatedCost: '',
        marketTrend: ''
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

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({...prev, [name]: value}));
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setResult(null);
        try {
            const predictionResult = await predictProfitAndRisk({ ...formData, language });
            setResult(predictionResult);
        } catch (error) {
            console.error("Error predicting profit:", error);
            toast({
              variant: "destructive",
              title: t('general.error'),
              description: t('general.tryAgain'),
            });
        } finally {
            setIsLoading(false);
        }
    };

    const soilFertilityOptions = [t('profitPredictor.fertilityOptions.high'), t('profitPredictor.fertilityOptions.medium'), t('profitPredictor.fertilityOptions.low')];
    const marketTrendOptions = [t('profitPredictor.marketTrendOptions.high'), t('profitPredictor.marketTrendOptions.stable'), t('profitPredictor.marketTrendOptions.low')];
    
    const fullResultText = useMemo(() => {
        if (!result) return '';
        const profitText = `${t('profitPredictor.mostLikely')}: ${result.profitPrediction.mostLikely}, ${t('profitPredictor.bestCase')}: ${result.profitPrediction.bestCase}, ${t('profitPredictor.worstCase')}: ${result.profitPrediction.worstCase}.`;
        const riskText = `${t('profitPredictor.riskLevel')}: ${result.riskAnalysis.riskLevel}. ${t('profitPredictor.riskFactors')}: ${result.riskAnalysis.riskFactors.join(', ')}.`;
        const recommendationsText = `${t('profitPredictor.recommendations')}: ${result.recommendations}`;
        return `${profitText} ${riskText} ${recommendationsText}`;
    }, [result, t]);

    const riskLevelVariant = {
        'Low': 'default',
        'Medium': 'destructive',
        'High': 'destructive'
    } as const;
    
    const riskLevelBg = {
        'Low': 'bg-green-100 dark:bg-green-900 border-green-200 dark:border-green-800',
        'Medium': 'bg-yellow-100 dark:bg-yellow-900 border-yellow-200 dark:border-yellow-800',
        'High': 'bg-red-100 dark:bg-red-900 border-red-200 dark:border-red-800',
    } as const;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('sidebar.profitPredictor')}</h1>
                <p className="text-muted-foreground">{t('profitPredictor.description')}</p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>{t('profitPredictor.enterDetails')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label htmlFor="crop">{t('cropCalendar.cropLabel')}</Label>
                                <Input id="crop" name="crop" value={formData.crop} onChange={handleInputChange} placeholder={t('cropCalendar.cropPlaceholder')} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="region">{t('cropCalendar.regionLabel')}</Label>
                                <Input id="region" name="region" value={formData.region} onChange={handleInputChange} placeholder={location.loading ? t('locationPlaceholder') : "e.g., Nashik, Maharashtra"} disabled={location.loading} required />
                            </div>
                           <div className="space-y-2">
                                <Label htmlFor="soilFertility">{t('profitPredictor.soilFertilityLabel')}</Label>
                                <Select onValueChange={(value) => handleSelectChange('soilFertility', value)} name="soilFertility" required>
                                    <SelectTrigger><SelectValue placeholder={t('profitPredictor.soilFertilityPlaceholder')} /></SelectTrigger>
                                    <SelectContent>
                                        {soilFertilityOptions.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="marketTrend">{t('profitPredictor.marketTrendLabel')}</Label>
                                <Select onValueChange={(value) => handleSelectChange('marketTrend', value)} name="marketTrend" required>
                                    <SelectTrigger><SelectValue placeholder={t('profitPredictor.marketTrendPlaceholder')} /></SelectTrigger>
                                    <SelectContent>
                                        {marketTrendOptions.map(type => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="estimatedCost">{t('profitPredictor.estimatedCostLabel')}</Label>
                                <Input id="estimatedCost" name="estimatedCost" value={formData.estimatedCost} onChange={handleInputChange} placeholder={t('profitPredictor.estimatedCostPlaceholder')} required />
                            </div>
                        </div>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {isLoading ? t('profitPredictor.analyzing') : t('profitPredictor.analyzeButton')}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {result && (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>{t('profitPredictor.analysisResults')}</CardTitle>
                             <ReadAloudButton text={fullResultText} />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-4">
                            <h3 className="font-semibold flex items-center gap-2"><DollarSign className="w-5 h-5 text-primary" /> {t('profitPredictor.profitPrediction')}</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">{t('profitPredictor.worstCase')}</CardTitle><TrendingDown className="h-4 w-4 text-destructive" /></CardHeader>
                                    <CardContent><div className="text-2xl font-bold">{result.profitPrediction.worstCase}</div></CardContent>
                                </Card>
                                 <Card className="border-primary">
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">{t('profitPredictor.mostLikely')}</CardTitle><ChevronsRight className="h-4 w-4 text-muted-foreground" /></CardHeader>
                                    <CardContent><div className="text-2xl font-bold text-primary">{result.profitPrediction.mostLikely}</div></CardContent>
                                </Card>
                                 <Card>
                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">{t('profitPredictor.bestCase')}</CardTitle><TrendingUp className="h-4 w-4 text-green-500" /></CardHeader>
                                    <CardContent><div className="text-2xl font-bold">{result.profitPrediction.bestCase}</div></CardContent>
                                </Card>
                            </div>
                        </div>

                         <div className="space-y-4">
                            <h3 className="font-semibold flex items-center gap-2"><Shield className="w-5 h-5 text-primary" /> {t('profitPredictor.riskAnalysis')}</h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card className={riskLevelBg[result.riskAnalysis.riskLevel]}>
                                    <CardHeader><CardTitle className="text-base">{t('profitPredictor.riskLevel')}</CardTitle></CardHeader>
                                    <CardContent><p className="text-3xl font-bold">{result.riskAnalysis.riskLevel}</p></CardContent>
                                </Card>
                                <Card>
                                    <CardHeader><CardTitle className="text-base">{t('profitPredictor.riskFactors')}</CardTitle></CardHeader>
                                    <CardContent>
                                        <ul className="list-disc list-inside space-y-1">
                                            {result.riskAnalysis.riskFactors.map((factor, i) => <li key={i}>{factor}</li>)}
                                        </ul>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                        
                         <div className="space-y-4">
                            <h3 className="font-semibold flex items-center gap-2"><Lightbulb className="w-5 h-5 text-primary" /> {t('profitPredictor.recommendations')}</h3>
                            <p className="text-muted-foreground bg-muted p-4 rounded-lg">{result.recommendations}</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
