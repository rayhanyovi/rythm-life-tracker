import type { Metadata } from "next";

import { ActivityLogScreen } from "@/components/activity-log/activity-log-screen";

export const metadata: Metadata = { title: "Activity Log" };

export default function Page() {
  return <ActivityLogScreen />;
}
