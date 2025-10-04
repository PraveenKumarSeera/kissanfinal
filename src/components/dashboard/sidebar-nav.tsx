"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from '@/components/ui/sidebar';
import type { NavItemGroup } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/hooks/use-language';
import { Icons } from '@/components/icons';
import {
  LayoutDashboard,
  Bot,
  CircleHelp,
  Store,
  BookOpen,
  Settings,
  HeartPulse,
  Sprout,
  Thermometer,
  CalendarDays,
  Landmark,
  FileScan,
  Leaf,
  GraduationCap,
  Sparkles,
  Camera,
  Bean,
  DollarSign,
  FileText
} from 'lucide-react';

export function SidebarNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const navItems: NavItemGroup[] = [
    {
      title: "",
      items: [
        {
          title: t('sidebar.dashboard'),
          href: '/',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: t('sidebar.aiAdvisory'),
      items: [
        {
          title: t('sidebar.cropRecommendation'),
          href: '/crop-recommendation',
          icon: Sprout,
        },
        {
          title: t('sidebar.diseaseDetection'),
          href: '/disease-detection',
          icon: Leaf,
        },
        {
          title: t('sidebar.soilAnalysis'),
          href: '/soil-analysis',
          icon: FileScan,
        },
        {
          title: t('sidebar.seedFertilizerRecommender'),
          href: '/seed-fertilizer-recommender',
          icon: Bean,
        },
        {
          title: t('sidebar.cropCalendar'),
          href: '/crop-calendar',
          icon: CalendarDays,
        },
        {
          title: t('sidebar.profitPredictor'),
          href: '/profit-predictor',
          icon: DollarSign,
        },
        {
          title: t('sidebar.documentTranslator'),
          href: '/document-translator',
          icon: FileText,
        }
      ],
    },
    {
      title: t('sidebar.marketplace'),
      items: [
        {
          title: t('sidebar.farmersMarket'),
          href: '/farmers-market',
          icon: Store,
        },
        {
          title: t('sidebar.schemeSuggester'),
          href: '/scheme-suggester',
          icon: Landmark,
        },
        {
          title: t('sidebar.communityHub'),
          href: '/community',
          icon: CircleHelp,
          disabled: true,
        },
      ],
    },
     {
      title: t('sidebar.resources'),
      items: [
        {
          title: t('sidebar.learningHub'),
          href: '/learning-hub',
          icon: GraduationCap,
          disabled: true,
        },
        {
          title: t('sidebar.mentalWellness'),
          href: '/mental-wellness',
          icon: Sparkles,
          disabled: true,
        },
         {
          title: t('sidebar.photoGuide'),
          href: '/photo-guide',
          icon: Camera,
          disabled: true,
        },
      ],
    },
  ];

  return (
    <Sidebar>
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
            <Link href="/" className="flex items-center gap-2 font-semibold font-headline">
                <Icons.logo className="h-6 w-6 text-primary" />
                <span className="group-data-[collapsible=icon]:hidden">{t('appName')}</span>
            </Link>
        </div>
        <div className="flex-1 overflow-auto">
            {navItems.map((group, index) => (
                <SidebarGroup key={index}>
                    {group.title && <SidebarGroupLabel>{group.title}</SidebarGroupLabel>}
                    <SidebarMenu>
                    {group.items.map((item) => (
                        <SidebarMenuItem key={item.href}>
                            <SidebarMenuButton
                                asChild
                                isActive={pathname === item.href}
                                className={cn(item.disabled && 'cursor-not-allowed opacity-50')}
                                tooltip={item.title}
                            >
                                <Link href={item.disabled ? '#' : item.href}>
                                    <item.icon className="h-4 w-4" />
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </div>
    </Sidebar>
  );
}
