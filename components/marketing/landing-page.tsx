import Link from "next/link";

import { Brand } from "@/components/app/brand";
import { TodayPreview } from "@/components/marketing/today-preview";
import { Button } from "@/components/ui/button";

const STEPS = [
  {
    title: "Name what matters",
    text: "Add a task and choose how often it comes back: every day, week or month.",
  },
  {
    title: "Open Today",
    text: "See only what is due now. Check it off, and leave a note if you like.",
  },
  {
    title: "Notice your rhythm",
    text: "Seven small bars show how the last days, weeks or months went.",
  },
];

const QUESTIONS = [
  {
    question: "What happens when I miss a day?",
    answer:
      "The streak starts again, and your history stays. Nothing piles up as overdue.",
  },
  {
    question: "Can I add one-time tasks?",
    answer: "Yes. A to-do with a due date appears on Today from that date.",
  },
  {
    question: "Does it work on my phone?",
    answer:
      "Yes, in the browser, and you can add it to your home screen. It needs a connection to save.",
  },
];

export function LandingPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 md:px-8">
      <header className="flex h-20 items-center justify-between">
        <Brand />
        <Button asChild variant="ghost">
          <Link href="/sign-in">Sign in</Link>
        </Button>
      </header>
      <main>
        <section className="grid items-center gap-12 py-12 md:grid-cols-2 md:py-24">
          <div className="animate-rise">
            <h1 className="text-4xl leading-tight font-semibold md:text-5xl md:leading-[1.1]">
              Build a rhythm you can actually keep
            </h1>
            <p className="mt-5 max-w-md text-lg text-muted-foreground">
              Rythm is a calm tracker for the things you do every day, week and
              month. It shows what is due now, and nothing else.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/sign-up">Start with Rythm</Link>
            </Button>
          </div>
          <TodayPreview />
        </section>
        <section className="border-t py-16 md:py-24">
          <h2 className="text-2xl font-semibold">How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ text, title }) => (
              <li key={title}>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1.5 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="border-t py-16 md:py-24">
          <h2 className="text-2xl font-semibold">Good to know</h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-3">
            {QUESTIONS.map(({ answer, question }) => (
              <div key={question}>
                <dt className="font-semibold">{question}</dt>
                <dd className="mt-1.5 text-muted-foreground">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <footer className="flex items-center justify-between border-t py-8 text-sm text-muted-foreground">
        <span>Rythm</span>
        <Link href="/sign-up" className="hover:text-foreground">
          Create an account
        </Link>
      </footer>
    </div>
  );
}
