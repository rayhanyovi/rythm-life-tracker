import Link from "next/link";

import { AuthForm } from "@/components/app/auth-form";
import { RequestPasswordResetForm } from "@/components/app/request-password-reset-form";
import { ResetPasswordForm } from "@/components/app/reset-password-form";

type AuthCardProps = {
  authNotice?: {
    description: string;
    title: string;
    variant?: "default" | "destructive";
  } | null;
  mode: "sign-in" | "sign-up" | "forgot-password" | "reset-password";
  resetPasswordError?: string | null;
  resetPasswordToken?: string | null;
};

const CONTENT = {
  "sign-in": {
    title: "Sign in",
    description: "Pick up where you left off.",
    prompt: "New to Rythm?",
    href: "/sign-up",
    link: "Create an account",
  },
  "sign-up": {
    title: "Create your account",
    description: "We add a few starter attributes, so you can begin right away.",
    prompt: "Already have an account?",
    href: "/sign-in",
    link: "Sign in",
  },
  "forgot-password": {
    title: "Reset your password",
    description: "Request a reset link and choose a new password.",
    prompt: "Remembered it?",
    href: "/sign-in",
    link: "Back to sign in",
  },
  "reset-password": {
    title: "Choose a new password",
    description: "You will be signed out on your other devices.",
    prompt: "Link not working?",
    href: "/forgot-password",
    link: "Request a new one",
  },
};

export function AuthCard({
  authNotice,
  mode,
  resetPasswordError = null,
  resetPasswordToken = null,
}: AuthCardProps) {
  const { description, href, link, prompt, title } = CONTENT[mode];

  return (
    <>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-1.5 mb-8 text-muted-foreground">{description}</p>
      {mode === "forgot-password" ? (
        <RequestPasswordResetForm />
      ) : mode === "reset-password" ? (
        <ResetPasswordForm
          searchError={resetPasswordError}
          token={resetPasswordToken}
        />
      ) : (
        <AuthForm mode={mode} initialNotice={authNotice} />
      )}
      <p className="mt-8 text-sm text-muted-foreground">
        {prompt}{" "}
        <Link
          href={href}
          className="font-medium text-foreground underline underline-offset-4"
        >
          {link}
        </Link>
      </p>
    </>
  );
}
