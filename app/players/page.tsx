import PlayersPanel from '../../components/players/PlayersPanel';
import { listPlayers } from '../../lib/store';

// Without this, the build would freeze the sample data into a static page.
export const dynamic = 'force-dynamic';

export default async function PlayersPage() {
  return <PlayersPanel players={await listPlayers()} />;
}
