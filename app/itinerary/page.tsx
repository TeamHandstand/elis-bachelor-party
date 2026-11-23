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
  // Hosted MP4 (faststart + byte-range) plays with sound on the unlock click
  // and needs no env setup. Override with NEXT_PUBLIC_RICKROLL_MP4 if desired.
  const mp4Url =
    process.env.NEXT_PUBLIC_RICKROLL_MP4 ||
    "https://assets.handstandwith.us/app/admin-site-uploads/1795410898064-rick-roll.mp4?width=1920&height=1080";
  return <Reveal mp4Url={mp4Url} looks={looks} />;
}
