"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RequestPasswordResetForm() {
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const redirectTo = new URL("/reset-password", window.location.origin).toString();
      const response = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo,
      });

      if (response.error) {
        setError(response.error.message ?? "Password reset request failed.");
        return;
      }

      setSubmittedEmail(email.trim());
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="forgot-password-email">Email</Label>
        <Input
            id="forgot-password-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
          />
      </div>

      {submittedEmail ? (
        <Alert title="Check your inbox">
            If <span className="font-medium text-foreground">{submittedEmail}</span> exists in
            Rythm, a reset link has been issued. In local development without an
            email provider, the link may appear in server logs.
          </Alert>
      ) : null}

      {error ? (
        <Alert variant="destructive" title="Request failed">{error}</Alert>
      ) : null}

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? <Loader2 className="size-4 animate-spin" /> : null}
        Send reset link
      </Button>
    </form>
  );
}
