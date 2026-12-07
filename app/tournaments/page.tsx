import TournamentsPanel from '../../components/tournaments/TournamentsPanel';
import { listTournaments } from '../../lib/store';

// Without this, the build would freeze the sample data into a static page.
export const dynamic = 'force-dynamic';

export default async function TournamentsPage() {
  return <TournamentsPanel tournaments={await listTournaments()} />;
}
