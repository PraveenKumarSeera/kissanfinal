"use client";

import { analyzeSoilAndRecommendCropsFromImage, type AnalyzeSoilAndRecommendCropsFromImageOutput } from "@/ai/flows/analyze-soil-and-recommend-crops-from-image";
import { useLanguage } from "@/hooks/use-language";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReadAloudButton } from "@/components/read-aloud-button";
import { Loader2, UploadCloud, Sprout, FileScan, Camera, Upload, XCircle } from 'lucide-react';
import Image from "next/image";
import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useDropzone } from 'react-dropzone';
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";

type InputMode = 'upload' | 'camera';

export default function SoilAnalysisPage() {
    const { t, language } = useLanguage();
    const { toast } = useToast();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AnalyzeSoilAndRecommendCropsFromImageOutput | null>(null);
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
        }
    };

    const handleSubmit = async () => {
        const dataUri = preview;
        if (!dataUri) return;

        setIsLoading(true);
        setResult(null);

        try {
            const analysisResult = await analyzeSoilAndRecommendCropsFromImage({ soilPhotoDataUri: dataUri, language: language });
            setResult(analysisResult);
        } catch (error) {
            console.error("Error analyzing soil:", error);
            toast({
                variant: "destructive",
                title: t('general.error'),
                description: t('general.tryAgain'),
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const fullAnalysisText = useMemo(() => {
        if (!result) return '';
        return `${t('soilAnalysis.soilType')}: ${result.soilType}. ${t('soilAnalysis.recommendedCrops')}: ${result.recommendedCrops.join(', ')}.`;
    }, [result, t]);

    const resetPreview = () => {
        setPreview(null);
        setFile(null);
        setResult(null);
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight font-headline">{t('soilAnalysis.title')}</h1>
                <p className="text-muted-foreground">{t('soilAnalysis.description')}</p>
            </div>
            
            <Card>
                 <CardContent className="p-6">
                     <div className="flex gap-2 mb-4">
                        <Button variant={inputMode === 'upload' ? 'default' : 'outline'} onClick={() => setInputMode('upload')}>
                            <Upload className="mr-2 h-4 w-4" /> {t('soilAnalysis.upload')}
                        </Button>
                        <Button variant={inputMode === 'camera' ? 'default' : 'outline'} onClick={() => setInputMode('camera')}>
                            <Camera className="mr-2 h-4 w-4" /> {t('soilAnalysis.camera')}
                        </Button>
                    </div>
                    
                    {inputMode === 'upload' && !preview && (
                        <div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${isDragActive ? 'border-primary bg-primary/10' : 'hover:border-primary/50'}`}>
                            <input {...getInputProps()} />
                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                <UploadCloud className="h-12 w-12" />
                                <p className="font-semibold">{t('soilAnalysis.uploadPrompt')}</p>
                                <p className="text-sm">{t('soilAnalysis.supportedFiles')}</p>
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
                                {t('soilAnalysis.capture')}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {preview && (
                 <Card>
                    <CardContent className="p-6 grid md:grid-cols-2 gap-6 items-center">
                        <div className="relative aspect-square w-full max-w-sm mx-auto rounded-lg overflow-hidden border">
                             <Image src={preview} alt="Uploaded soil" layout="fill" objectFit="cover" />
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-semibold text-lg">{t('soilAnalysis.imagePreview')}</h3>
                            <div className="flex gap-2">
                                <Button onClick={handleSubmit} disabled={isLoading}>
                                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {isLoading ? t('soilAnalysis.analyzing') : t('soilAnalysis.analyzeButton')}
                                </Button>
                                 <Button variant="outline" onClick={resetPreview} disabled={isLoading}>
                                    {t('soilAnalysis.retakeButton')}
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
                            <CardTitle>{t('soilAnalysis.analysisResults')}</CardTitle>
                            <ReadAloudButton text={fullAnalysisText} />
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                             <h3 className="font-semibold flex items-center gap-2"><FileScan className="w-5 h-5" /> {t('soilAnalysis.soilType')}</h3>
                             <p className="text-lg font-bold text-primary">{result.soilType}</p>
                        </div>
                         <div className="space-y-2">
                             <h3 className="font-semibold flex items-center gap-2"><Sprout className="w-5 h-5" /> {t('soilAnalysis.recommendedCrops')}</h3>
                            <div className="flex flex-wrap gap-2">
                                {result.recommendedCrops.map((crop, index) => (
                                    <div key={index} className="bg-primary/20 text-primary-foreground rounded-full px-3 py-1 text-sm font-medium">
                                        {crop}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
