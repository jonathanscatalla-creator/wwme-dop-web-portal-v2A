import { redirect } from 'next/navigation';

export default function LegacyNewWeekendRedirectPage() {
  redirect('/weekends/new');
}
