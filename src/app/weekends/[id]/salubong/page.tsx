'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { SundayProgramCard } from '@/components/weekend/SundayProgramCard';
import { SEED_WEEKENDS } from '@/lib/seed-data';
import { useCommunioStore } from '@/store/useCommunioStore';

export default function WeekendSalubongPage() {
  const params = useParams<{ id: string }>();
  const weekendId = typeof params?.id === 'string' ? params.id : 'wknd-feb-27';
  const weekends = useCommunioStore((s) => s.weekends);

  const weekend = useMemo(() => {
    const all = weekends.length > 0 ? weekends : SEED_WEEKENDS;
    return (
      all.find((w) => w.id === weekendId) ??
      SEED_WEEKENDS.find((w) => w.id === weekendId) ??
      SEED_WEEKENDS[0]
    );
  }, [weekends, weekendId]);

  return (
    <div className="mx-auto max-w-6xl min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href={`/weekends/${weekend.id}`}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#53565A] transition-colors hover:border-[#CB333B]/45 hover:text-[#CB333B]"
        >
          <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
          <span>Back to Weekend Workspace</span>
        </Link>
      </div>

      <SundayProgramCard weekend={weekend} />
    </div>
  );
}
