'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  BadgeCheck,
  CalendarHeart,
  Compass,
  Flame,
  PartyPopper,
  Tag,
} from 'lucide-react';
import { CompletedWeekendTemplate } from '@/components/weekend/CompletedWeekendTemplate';
import { Pillar1WeekendHub } from '@/components/weekend/Pillar1WeekendHub';
import { SEED_WEEKENDS } from '@/lib/seed-data';
import { useCommunioStore } from '@/store/useCommunioStore';

export default function UnifiedWeekendDetailPage() {
  const params = useParams<{ id: string }>();
  const weekendId = typeof params?.id === 'string' ? params.id : 'wknd-feb-27';
  const weekends = useCommunioStore((s) => s.weekends);

  const weekend = useMemo(() => {
    const all = weekends.length > 0 ? weekends : SEED_WEEKENDS;
    return (
      all.find((w) => w.id === weekendId) ??
      SEED_WEEKENDS.find((w) => w.id === weekendId) ??
      null
    );
  }, [weekends, weekendId]);

  const subRoutes = [
    {
      label: 'Pipeline & Matching',
      href: `/weekends/${weekendId}`,
      icon: CalendarHeart,
    },
    {
      label: 'Pre-Weekend Tasks',
      href: `/weekends/${weekendId}/pre-weekend`,
      icon: BadgeCheck,
    },
    {
      label: 'Nametags & Rooming',
      href: `/weekends/${weekendId}/nametags`,
      icon: Tag,
    },
    {
      label: '24h Prayer Vigil',
      href: `/weekends/${weekendId}/prayer-vigil`,
      icon: Flame,
    },
    {
      label: 'Sunday Salubong',
      href: `/weekends/${weekendId}/salubong`,
      icon: PartyPopper,
    },
    {
      label: 'Staging Cockpit',
      href: `/weekends/${weekendId}/staging`,
      icon: Compass,
    },
  ];

  return (
    <div className="min-w-0 space-y-4">
      <nav
        aria-label="Unified Weekend Workspace Navigation"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-gray-200/85 bg-white px-3.5 py-2.5 shadow-2xs"
      >
        {subRoutes.map((item) => {
          const Icon = item.icon;
          const isOverview = item.href === `/weekends/${weekendId}`;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                isOverview
                  ? 'border-[#CB333B]/40 bg-[#FFF5F5] font-semibold text-[#CB333B]'
                  : 'border-gray-200 bg-[#FAF9F6] text-[#53565A] hover:border-[#CB333B]/45 hover:bg-white hover:text-[#CB333B]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {weekend?.status === 'completed' ? (
        <CompletedWeekendTemplate weekendId={weekendId} />
      ) : (
        <Pillar1WeekendHub key={weekendId} routeWeekendId={weekendId} />
      )}
    </div>
  );
}
