import { AppShell } from "@/components/app/app-shell";
import { requireSession } from "@/lib/session";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user } = await requireSession();

  return (
    <AppShell user={{ email: user.email, name: user.name }}>{children}</AppShell>
  );
}
