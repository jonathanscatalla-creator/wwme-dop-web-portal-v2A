import { redirect } from 'next/navigation';

export default function LegacyWeekendRedirectPage() {
  redirect('/weekends');
}
