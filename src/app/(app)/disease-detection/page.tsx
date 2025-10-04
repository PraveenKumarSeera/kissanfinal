"use client";

import { diagnosePlantDiseaseFromImage, type DiagnosePlantDiseaseFromImageOutput } from "@/ai/flows/diagnose-plant-disease-from-image";
import { useLanguage } from "@/hooks/use-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, UploadCloud, Leaf, CheckCircle, XCircle } from 'lucide-react';
import Image from "next/image";
import { useState, useCallback, useMemo } from "react";
import { useDropzone } from 'react-dropzone';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function DiseaseDetectionPage() {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<DiagnosePlantDiseaseFromImageOutput | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            const selectedFile = acceptedFiles[0];
            setFile(selectedFile);
            setResult(null);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/webp': ['.webp'] },
        multiple: false
    });

    const handleSubmit = async () => {
        if (!file) return;
        setIsLoading(true);
        setResult(null);

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = async () => {
            const base64String = reader.result as string;
            try {
                const diagnosisResult = await diagnosePlantDiseaseFromImage({ photoDataUri: base64String, language: language });
                setResult(diagnosisResult);
            } catch (error) {
                console.error("Error diagnosing disease:", error);
                 toast({
                    variant: "destructive",
                    title: t('general.error'),
                    description: t('general.tryAgain'),
                });
            } finally {
                setIsLoading(false);
            }
        };
        reader.onerror = (error) => {
            console.error("Error reading file:", error);
            setIsLoading(false);
        };
    };

    const fullDiagnosisText = useMemo(() => {
      if (!result) return '';
      if (result.diseaseIdentification.diseaseDetected) {
        return `${t('diseaseDetection.diseaseDetected')}: ${result.diseaseIdentification.diseaseName}. ${t('diseaseDetection.organic')}: ${result.remedies.organicRemedies}. ${t('diseaseDetection.chemical')}: ${result.remedies.chemicalRemedies}.`;
      } else {
        return t('diseaseDetection.noDiseaseDetected');
      }
    }, [result, t]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('diseaseDetection.title')}</h1>
                <p className="text-muted-foreground">{t('diseaseDetection.description')}</p>
            </div>
            
            <Card>
                 <CardContent className="p-6">
                    <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                        <input {...getInputProps()} />
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                            <UploadCloud className="h-12 w-12" />
                            <p className="font-semibold">{t('diseaseDetection.uploadPrompt')}</p>
                            <p className="text-sm">{t('diseaseDetection.supportedFiles')}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {preview && (
                 <Card>
                    <CardContent className="p-6 grid md:grid-cols-2 gap-6 items-center">
                        <div className="relative aspect-square w-full max-w-sm mx-auto rounded-lg overflow-hidden border">
                             <Image src={preview} alt="Uploaded leaf" fill objectFit="cover" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">Image Preview</h3>
                             <Button onClick={handleSubmit} disabled={isLoading || !file}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {isLoading ? t('diseaseDetection.analyzing') : "Analyze Image"}
                            </Button>
                        </div>
                    </CardContent>
                 </Card>
            )}

            {result && (
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <CardTitle>{t('diseaseDetection.analysisResults')}</CardTitle>
                            <ReadAloudButton text={fullDiagnosisText} />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {result.diseaseIdentification.diseaseDetected ? (
                             <div className="space-y-4">
                                <Alert variant="destructive">
                                    <XCircle className="h-4 w-4" />
                                    <AlertTitle>{t('diseaseDetection.diseaseDetected')}</AlertTitle>
                                    <AlertDescription>
                                        {t('diseaseDetection.diseaseName')}: <span className="font-semibold">{result.diseaseIdentification.diseaseName}</span>
                                    </AlertDescription>
                                </Alert>
                                <div>
                                    <Label>{t('diseaseDetection.confidence')}</Label>
                                    <Progress value={result.diseaseIdentification.confidenceLevel * 100} className="w-full" />
                                    <p className="text-sm text-muted-foreground mt-1">{(result.diseaseIdentification.confidenceLevel * 100).toFixed(2)}%</p>
                                </div>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2 text-base"><Leaf className="h-5 w-5 text-green-500" />{t('diseaseDetection.organic')}</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground">{result.remedies.organicRemedies}</p>
                                        </CardContent>
                                    </Card>
                                     <Card>
                                        <CardHeader>
                                            <CardTitle className="flex items-center gap-2 text-base"><Leaf className="h-5 w-5 text-orange-500" />{t('diseaseDetection.chemical')}</CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-sm text-muted-foreground">{result.remedies.chemicalRemedies}</p>
                                        </CardContent>
                                    </Card>
                                </div>
                             </div>
                        ) : (
                             <Alert variant="default" className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                                <CheckCircle className="h-4 w-4 text-green-600" />
                                <AlertTitle className="text-green-800 dark:text-green-300">{t('diseaseDetection.noDiseaseDetected')}</AlertTitle>
                                <AlertDescription className="text-green-700 dark:text-green-400">
                                    Our analysis did not detect any common diseases on this leaf. Continue to monitor your crops for any changes.
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
