import type { Metadata } from "next";
import Reveal from "./Reveal";

// Deliberately boring metadata so link previews don't spoil it.
export const metadata: Metadata = {
  title: "Weekend Itinerary (private)",
  description: "Schedule, addresses and who owes what. Don't forward this.",
};

export default function ItineraryPage({
  searchParams,
}: {
  searchParams: { looks?: string };
}) {
  const raw = searchParams?.looks;
  const looks = raw === "sheets" || raw === "docs" ? raw : null;
  return <Reveal mp4Url={process.env.NEXT_PUBLIC_RICKROLL_MP4 || null} looks={looks} />;
}
