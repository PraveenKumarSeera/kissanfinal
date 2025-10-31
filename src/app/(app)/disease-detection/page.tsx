"use client";

import { diagnosePlantDiseaseFromImage, type DiagnosePlantDiseaseFromImageOutput } from "@/ai/flows/diagnose-plant-disease-from-image";
import { useLanguage } from "@/hooks/use-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Label } from "@/components/ui/label";
import { Loader2, UploadCloud, Leaf, CheckCircle, XCircle, Camera, Upload } from 'lucide-react';
import Image from "next/image";
import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useDropzone } from 'react-dropzone';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type InputMode = 'upload' | 'camera';

export default function DiseaseDetectionPage() {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<DiagnosePlantDiseaseFromImageOutput | null>(null);
    const [inputMode, setInputMode] = useState<InputMode>('upload');
    const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const getCameraPermission = useCallback(async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Not Supported",
          description: "Your browser does not support camera access.",
        });
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: t('diseaseDetection.cameraError'),
          description: t('diseaseDetection.cameraPermission'),
        });
      }
    }, [t, toast]);

    useEffect(() => {
        if (inputMode === 'camera' && hasCameraPermission === null) {
            getCameraPermission();
        }

        return () => {
            // Stop camera stream when component unmounts or mode changes
            if (videoRef.current?.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        }
    }, [inputMode, hasCameraPermission, getCameraPermission]);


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

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            context?.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
            const dataUri = canvas.toDataURL('image/jpeg');
            setPreview(dataUri);
            setResult(null);

            // Convert data URI to File object
            fetch(dataUri)
                .then(res => res.blob())
                .then(blob => {
                    const capturedFile = new File([blob], "capture.jpg", { type: "image/jpeg" });
                    setFile(capturedFile);
                });
        }
    };

    const handleSubmit = async () => {
        const dataUri = preview;
        if (!dataUri) return;

        setIsLoading(true);
        setResult(null);

        try {
            const diagnosisResult = await diagnosePlantDiseaseFromImage({ photoDataUri: dataUri, language: language });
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

    const fullDiagnosisText = useMemo(() => {
      if (!result) return '';
      if (result.diseaseIdentification.diseaseDetected) {
        return `${t('diseaseDetection.diseaseDetected')}: ${result.diseaseIdentification.diseaseName}. ${t('diseaseDetection.organic')}: ${result.remedies.organicRemedies}. ${t('diseaseDetection.chemical')}: ${result.remedies.chemicalRemedies}.`;
      } else {
        return t('diseaseDetection.noDiseaseDetected');
      }
    }, [result, t]);

    const resetPreview = () => {
        setPreview(null);
        setFile(null);
        setResult(null);
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('diseaseDetection.title')}</h1>
                <p className="text-muted-foreground">{t('diseaseDetection.description')}</p>
            </div>
            
            <Card>
                 <CardContent className="p-6">
                     <div className="flex gap-2 mb-4">
                        <Button variant={inputMode === 'upload' ? 'default' : 'outline'} onClick={() => setInputMode('upload')}>
                            <Upload className="mr-2 h-4 w-4" /> {t('diseaseDetection.upload')}
                        </Button>
                        <Button variant={inputMode === 'camera' ? 'default' : 'outline'} onClick={() => setInputMode('camera')}>
                            <Camera className="mr-2 h-4 w-4" /> {t('diseaseDetection.camera')}
                        </Button>
                    </div>

                    {inputMode === 'upload' && !preview && (
                        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                            <input {...getInputProps()} />
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                <UploadCloud className="h-12 w-12" />
                                <p className="font-semibold">{t('diseaseDetection.uploadPrompt')}</p>
                                <p className="text-sm">{t('diseaseDetection.supportedFiles')}</p>
                            </div>
                        </div>
                    )}

                    {inputMode === 'camera' && !preview && (
                        <div className="space-y-4">
                            <div className="relative w-full aspect-video bg-muted rounded-lg overflow-hidden border">
                                <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                                <canvas ref={canvasRef} className="hidden" />
                            </div>
                             {hasCameraPermission === false && (
                                <Alert variant="destructive">
                                    <XCircle className="h-4 w-4" />
                                    <AlertTitle>{t('diseaseDetection.cameraError')}</AlertTitle>
                                    <AlertDescription>{t('diseaseDetection.cameraPermission')}</AlertDescription>
                                </Alert>
                            )}
                            <Button onClick={handleCapture} disabled={!hasCameraPermission}>
                                <Camera className="mr-2 h-4 w-4" />
                                {t('diseaseDetection.capture')}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {preview && (
                 <Card>
                    <CardContent className="p-6 grid md:grid-cols-2 gap-6 items-center">
                        <div className="relative aspect-square w-full max-w-sm mx-auto rounded-lg overflow-hidden border">
                             <Image src={preview} alt="Uploaded leaf" layout="fill" objectFit="cover" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">{t('diseaseDetection.imagePreview')}</h3>
                            <div className="flex gap-2">
                                <Button onClick={handleSubmit} disabled={isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {isLoading ? t('diseaseDetection.analyzing') : t('diseaseDetection.analyzeButton')}
                                </Button>
                                <Button variant="outline" onClick={resetPreview} disabled={isLoading}>
                                    {t('diseaseDetection.retakeButton')}
                                </Button>
                            </div>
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
                                    {t('diseaseDetection.noDiseaseAdvice')}
                                </AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
