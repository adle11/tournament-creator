import TeamsPanel from '../../components/teams/TeamsPanel';
import { listPlayers, listTeams } from '../../lib/store';

// Without this, the build would freeze the sample data into a static page.
export const dynamic = 'force-dynamic';

export default async function TeamsPage() {
  const [teams, players] = await Promise.all([listTeams(), listPlayers()]);
  return <TeamsPanel teams={teams} players={players} />;
}
