"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLanguage } from "@/hooks/use-language";
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Languages className="h-[1.2rem] w-[1.2rem]" />
          <span className="sr-only">Toggle language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLanguage('en')} disabled={language === 'en'}>
          English
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('hi')} disabled={language === 'hi'}>
          हिंदी (Hindi)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('bn')} disabled={language === 'bn'}>
          বাংলা (Bengali)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('ta')} disabled={language === 'ta'}>
          தமிழ் (Tamil)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('te')} disabled={language === 'te'}>
          తెలుగు (Telugu)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('mr')} disabled={language === 'mr'}>
          मराठी (Marathi)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('gu')} disabled={language === 'gu'}>
          ગુજરાતી (Gujarati)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('kn')} disabled={language === 'kn'}>
          ಕನ್ನಡ (Kannada)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage('ml')} disabled={language === 'ml'}>
          മലയാളം (Malayalam)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
