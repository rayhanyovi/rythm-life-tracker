"use client";

import { AttributeLabel } from "@/components/tasks/attribute-label";
import { NoteForm } from "@/components/tasks/note-form";
import { useTaskComposer } from "@/components/tasks/task-composer";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Sheet, SheetBody, SheetContent, SheetFooter } from "@/components/ui/sheet";
import { useDeleteCompletion, useSaveNote } from "@/hooks/mutations";
import type { Detail } from "@/hooks/use-detail";
import type { Cadence } from "@/lib/api-types";
import { getCadenceLabel } from "@/lib/format";

export type CompletionDetail = {
  attributeName: string;
  cadence: Cadence;
  completionId: string | null;
  note: string | null;
  taskId: string;
  title: string;
  /** When it was done, or when it is due if it has not been. */
  when: string;
};

/** Detail of one occurrence of a task, on the screens that look beyond today. */
export function CompletionSheet({
  detail: { close, isOpen, value },
}: {
  detail: Detail<CompletionDetail>;
}) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && close()}>
      {value ? <CompletionContent detail={value} onClose={close} /> : null}
    </Sheet>
  );
}

function CompletionContent({
  detail,
  onClose,
}: {
  detail: CompletionDetail;
  onClose: () => void;
}) {
  const { editTask } = useTaskComposer();
  const saveNote = useSaveNote();
  const deleteCompletion = useDeleteCompletion();
  const { completionId } = detail;

  return (
    <SheetContent
      title={detail.title}
      description={
        <span className="flex items-center gap-3">
          <AttributeLabel name={detail.attributeName} />
          {getCadenceLabel(detail.cadence)}
        </span>
      }
    >
      <SheetBody>
        <p className="text-sm text-muted-foreground">{detail.when}</p>
        {completionId ? (
          <NoteForm
            note={detail.note}
            isPending={saveNote.isPending}
            onSave={(note) =>
              saveNote.mutate({ completionId, note }, { onSuccess: onClose })
            }
          />
        ) : null}
      </SheetBody>
      <SheetFooter>
        <Button
          variant="outline"
          onClick={() => {
            onClose();
            editTask(detail.taskId);
          }}
        >
          Edit task
        </Button>
        {completionId ? (
          <ConfirmButton
            className="ml-auto"
            title="Remove this completion?"
            description="The task goes back to not done for that period, and the note is deleted with it."
            confirmLabel="Remove"
            disabled={deleteCompletion.isPending}
            onConfirm={() =>
              deleteCompletion.mutate(completionId, { onSuccess: onClose })
            }
          >
            Remove completion
          </ConfirmButton>
        ) : null}
      </SheetFooter>
    </SheetContent>
  );
}
