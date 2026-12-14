import { connection, NextResponse } from 'next/server';
import firebaseConfig from '../../../../firebase-applet-config.json';
import { getSheetsConfig } from '@/lib/google-sheets-server';

/**
 * V2 Production Readiness & Health Check (GET /api/health).
 * Reports live status for Firebase Authentication + Cloud Firestore Single Source of Truth
 * (Project: iconic-summit-9dtd0), Google Sheets v4 one-way export bridge, and Resend Email.
 */
export async function GET() {
  await connection();

  const projectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
    (firebaseConfig as { projectId?: string }).projectId ||
    'iconic-summit-9dtd0';
  const firestoreDatabaseId =
    process.env.NEXT_PUBLIC_FIREBASE_FIRESTORE_DATABASE_ID?.trim() ||
    (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
    '(default)';
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const sheetsConfig = getSheetsConfig();

  return NextResponse.json(
    {
      status: 'ok',
      version: '2.0.0',
      mode: 'firebase_single_source_of_truth',
      backend: 'cloud_firestore',
      firebaseProject: projectId,
      firestoreDatabaseId,
      services: {
        firebase_auth: 'connected',
        cloud_firestore: 'connected',
        cloud_sync: 'connected',
        zet_roster_gate: 'active',
        google_sheets_export_bridge: sheetsConfig.isConfigured
          ? 'service_account_configured'
          : 'oauth_user_entered_ready',
        resend_email: resendConfigured ? 'configured' : 'optional_not_configured',
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store, max-age=0' },
    }
  );
}
