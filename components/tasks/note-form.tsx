"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

/** Edits the note of one completion. Remount with a `key` to switch notes. */
export function NoteForm({
  isPending,
  note,
  onSave,
}: {
  isPending: boolean;
  note: string | null;
  onSave: (note: string) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(note ?? "");
  const isChanged = draft.trim() !== (note ?? "");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSave(draft);
      }}
      className="space-y-3"
    >
      <Field label="Note" htmlFor={id}>
        <Textarea
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="How did it go?"
        />
      </Field>
      {isChanged ? (
        <Button type="submit" size="sm" disabled={isPending}>
          Save note
        </Button>
      ) : null}
    </form>
  );
}
