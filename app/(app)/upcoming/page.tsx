import type { Metadata } from "next";

import { UpcomingScreen } from "@/components/upcoming/upcoming-screen";

export const metadata: Metadata = { title: "Upcoming" };

export default function Page() {
  return <UpcomingScreen />;
}
