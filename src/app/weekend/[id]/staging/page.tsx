import { redirect } from 'next/navigation';

export default async function LegacyWeekendStagingRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/weekends/${encodeURIComponent(id)}/staging`);
}
