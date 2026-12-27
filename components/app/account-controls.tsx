"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export type AccountUser = { email: string; name: string };

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title="Switch theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon className="dark:hidden" />
      <Sun className="hidden dark:block" />
      <span className="sr-only">Switch theme</span>
    </Button>
  );
}

function SignOutButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  const signOut = () =>
    startTransition(async () => {
      const { error } = await authClient.signOut();

      if (error) {
        toast.error("Could not sign out. Please try again.");
        return;
      }

      // The next person to sign in here must not see this account's tasks.
      queryClient.clear();
      router.push("/sign-in");
      router.refresh();
    });

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      title="Sign out"
      disabled={isPending}
      onClick={signOut}
    >
      <LogOut />
      <span className="sr-only">Sign out</span>
    </Button>
  );
}

export function AccountControls({ user }: { user: AccountUser }) {
  return (
    <div className="flex items-center gap-1">
      <div className="min-w-0 flex-1 pl-3 text-[13px] leading-tight">
        <p className="truncate font-medium">{user.name}</p>
        <p className="truncate text-muted-foreground">{user.email}</p>
      </div>
      <ThemeToggle />
      <SignOutButton />
    </div>
  );
}
