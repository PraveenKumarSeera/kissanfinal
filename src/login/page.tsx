"use client";

import { useState } from 'react';
import Image from 'next/image';
import { login } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLanguage } from '@/hooks/use-language';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Loader2 } from 'lucide-react';
import { Icons } from '@/components/icons';

export default function LoginPage() {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const bgImage = PlaceHolderImages.find(p => p.id === 'login-background');

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    await login();
    // No need to setIsLoading(false) because of redirect
  };

  return (
    <div className="w-full h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[350px] gap-6">
            <div className="grid gap-2 text-center">
                <div className="flex justify-center items-center gap-2">
                    <Icons.logo className="h-12 w-12 text-primary" />
                    <h1 className="text-3xl font-bold font-headline">{t('appName')}</h1>
                </div>
                <p className="text-balance text-muted-foreground">{t('login.subtitle')}</p>
            </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{t('login.title')}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">{t('login.emailLabel')}</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder={t('login.emailPlaceholder')}
                    defaultValue="farmer@kissan-connect.io"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">{t('login.passwordLabel')}</Label>
                  </div>
                  <Input id="password" type="password" defaultValue="password" required />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isLoading ? t('login.loggingIn') : t('login.button')}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="hidden bg-muted lg:block relative">
        {bgImage && (
          <Image
            src={bgImage.imageUrl}
            alt={bgImage.description}
            data-ai-hint={bgImage.imageHint}
            fill
            className="object-cover"
          />
        )}
      </div>
    </div>
  );
}
