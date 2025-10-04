// src/components/read-aloud-button.tsx
"use client";

import { useState, useRef, useEffect } from 'react';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { useLanguage } from '@/hooks/use-language';
import { Button } from '@/components/ui/button';
import { Volume2, Loader2, Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from './hooks/use-toast';

interface ReadAloudButtonProps {
  text: string;
  className?: string;
}

export function ReadAloudButton({ text, className }: ReadAloudButtonProps) {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Cleanup audio element on component unmount or when src changes
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlayback = async () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    if (audioRef.current && audioRef.current.src === audioSrc) {
        audioRef.current.play();
        setIsPlaying(true);
        return;
    }

    setIsLoading(true);
    try {
      const response = await textToSpeech({ text, language });
      setAudioSrc(response.audioDataUri);
      
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.onended = () => setIsPlaying(false);
        audioRef.current.onerror = () => {
            setIsPlaying(false);
            setIsLoading(false);
            toast({
                variant: 'destructive',
                title: t('general.error'),
                description: t('general.tryAgain'),
            });
        };
      }
      
      audioRef.current.src = response.audioDataUri;
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Error generating speech:", error);
      toast({
        variant: 'destructive',
        title: t('general.error'),
        description: t('general.tryAgain'),
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handlePlayback}
      disabled={isLoading}
      className={cn('h-8 w-8', className)}
      aria-label={t('general.readAloud')}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isPlaying ? (
        <Pause className="h-4 w-4" />
      ) : (
        <Play className="h-4 w-4" />
      )}
    </Button>
  );
}
