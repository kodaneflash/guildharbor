import { ComingSoon } from "@/components/coming-soon";

export default function EscrowPage() {
  return <ComingSoon page="Escrow" />;
}

/* Previous landing page, retained for launch.
import { DealList } from "@/components/deal-list";
import { pageNumber } from "@/db/queries/community";
export default async function DealsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) { return <DealList page={pageNumber((await searchParams).page)} />; }
*/
