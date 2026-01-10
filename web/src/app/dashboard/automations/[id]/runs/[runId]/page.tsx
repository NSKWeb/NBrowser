import { PlaybackViewer } from '@/components/PlaybackViewer';

export default function RunDetailsPage({
  params,
}: {
  params: { id: string; runId: string };
}) {
  return <PlaybackViewer automationId={params.id} runId={params.runId} />;
}
