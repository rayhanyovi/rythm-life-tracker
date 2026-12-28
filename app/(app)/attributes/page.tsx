import type { Metadata } from "next";

import { AttributesScreen } from "@/components/attributes/attributes-screen";

export const metadata: Metadata = { title: "Attributes" };

export default function Page() {
  return <AttributesScreen />;
}
