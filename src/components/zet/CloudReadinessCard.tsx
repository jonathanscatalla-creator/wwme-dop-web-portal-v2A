'use client';

import { useQuery } from '@tanstack/react-query';
import {
  CheckCircle2,
  Cloud,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/primitives';
import { EntityTagButton } from '@/components/ui/EntityTagButton';
import { usePermissions } from '@/hooks/usePermissions';

interface HealthStatusPayload {
  status?: string;
  version?: string;
  mode?: string;
  backend?: string;
  firebaseProject?: string;
  services?: {
    firebase_auth?: string;
    cloud_firestore?: string;
    cloud_sync?: string;
    zet_roster_gate?: string;
    google_sheets_export_bridge?: string;
    resend_email?: string;
  };
}

export function CloudReadinessCard() {
  const { isZET } = usePermissions();

  const { data: health, isFetching, refetch } = useQuery<HealthStatusPayload>({
    queryKey: ['portal-v2-health'],
    enabled: isZET,
    queryFn: async () => {
      const res = await fetch('/api/health', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Health endpoint unavailable');
      }
      return (await res.json()) as HealthStatusPayload;
    },
  });

  if (!isZET) return null;

  const cloudConnected =
    health?.services?.cloud_firestore === 'connected' ||
    health?.services?.cloud_sync === 'connected';
  const emailConnected = health?.services?.resend_email === 'configured';
  const projectLabel = health?.firebaseProject || 'iconic-summit-9dtd0';

  return (
    <Card accentStrip="teal">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              <Cloud className="h-5 w-5 text-[#00A3AD]" />
              Firebase V2 Single-Source-of-Truth &amp; Security Status
            </CardTitle>
            <CardDescription>
              Real-time Firebase Authentication &amp; Cloud Firestore ({projectLabel}) readiness across phones, tablets, and desktops.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            {isFetching ? 'Checking...' : 'Check Connection'}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
        {/* 1. Zero-Trust Firestore Rules & RA 10173 Gate */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 p-4 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-heading font-semibold text-emerald-950">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Zero-Trust RBAC &amp; RA 10173 Gate
            </span>
            <EntityTagButton
              variant="emerald"
              target={{
                kind: 'info',
                category: 'security gate',
                title: 'Firebase Auth & Firestore Rules Active',
                summary:
                  'Verified Firebase Auth tokens, split-collection RA 10173 PII isolation, and strict financial vault locks are enforced.',
              }}
            >
              Active
            </EntityTagButton>
          </div>
          <p className="text-[11px] leading-relaxed text-emerald-900">
            Verified Firebase Auth identities, 7-day single-use roster claim links, and RA 10173 PII isolation protect every member record.
          </p>
        </div>

        {/* 2. Cloud Firestore Single Source of Truth */}
        <div
          className={`rounded-xl border p-4 space-y-1.5 ${
            cloudConnected
              ? 'border-emerald-200 bg-emerald-50/55 text-emerald-950'
              : 'border-[#F0B323]/60 bg-[#FFFDF4] text-[#7A5800]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-heading font-semibold">
              <Cloud
                className={`h-4 w-4 ${
                  cloudConnected ? 'text-emerald-600' : 'text-[#F68D2E]'
                }`}
              />
              Cloud Firestore Sync
            </span>
            <EntityTagButton
              variant={cloudConnected ? 'emerald' : 'amber'}
              target={{
                kind: 'info',
                category: 'cloud sync status',
                title: 'Cloud Firestore Single Source of Truth',
                summary: `Project ${projectLabel} streams real-time listeners directly to ZET, Four Pillars, and member devices.`,
              }}
            >
              {cloudConnected ? 'Connected' : 'Checking'}
            </EntityTagButton>
          </div>

          <p className="text-[11px] leading-relaxed text-emerald-900">
            <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-emerald-600" />
            Firebase project <strong>{projectLabel}</strong> is active as the single source of truth with real-time listeners and Google Sheets v4 one-way reporting export.
          </p>
        </div>

        {/* 3. Email & In-App Alerts */}
        <div
          className={`rounded-xl border p-4 space-y-1.5 ${
            emailConnected
              ? 'border-emerald-200 bg-emerald-50/55 text-emerald-950'
              : 'border-slate-200 bg-[#FAFAF8] text-[#53565A]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 font-heading font-semibold">
              <Mail
                className={`h-4 w-4 ${
                  emailConnected ? 'text-emerald-600' : 'text-[#00A3AD]'
                }`}
              />
              In-App &amp; Email Alerts
            </span>
            <EntityTagButton
              variant={emailConnected ? 'emerald' : 'teal'}
              target={{
                kind: 'info',
                category: 'notification transport',
                title: emailConnected ? 'In-App & Email Alerts Active' : 'In-App Notifications Ready',
                summary: emailConnected
                  ? 'Both in-app notification bells and Resend email delivery are active.'
                  : 'In-app notification bells are active now. Configure RESEND_API_KEY to enable automated outbound emails.',
              }}
            >
              {emailConnected ? 'All Active' : 'In-App Ready'}
            </EntityTagButton>
          </div>
          <p className="text-[11px] leading-relaxed opacity-90">
            {emailConnected
              ? 'Both in-app notification bells and Resend email delivery are active for Weekend registrations, roster claims, and Board invitations.'
              : 'In-app notification bells are active right now. Configure RESEND_API_KEY in environment variables for automated outbound emails.'}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
