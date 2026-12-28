"use client";

import { AttributeLabel } from "@/components/tasks/attribute-label";
import { NoteForm } from "@/components/tasks/note-form";
import { RhythmStrip } from "@/components/tasks/rhythm-strip";
import { useTaskComposer } from "@/components/tasks/task-composer";
import { Button } from "@/components/ui/button";
import { Sheet, SheetBody, SheetContent, SheetFooter } from "@/components/ui/sheet";
import { useSaveNote, useToggleTask } from "@/hooks/mutations";
import type { TodayItem } from "@/lib/api-types";
import { formatPeriods, getCadenceLabel } from "@/lib/format";

export function TodaySheet({
  isOpen,
  item,
  onClose,
}: {
  isOpen: boolean;
  item: TodayItem | null;
  onClose: () => void;
}) {
  return (
    <Sheet
      open={isOpen && item !== null}
      onOpenChange={(open) => !open && onClose()}
    >
      {item ? <TodaySheetContent item={item} onClose={onClose} /> : null}
    </Sheet>
  );
}

function TodaySheetContent({
  item,
  onClose,
}: {
  item: TodayItem;
  onClose: () => void;
}) {
  const { editTask } = useTaskComposer();
  const toggleTask = useToggleTask();
  const saveNote = useSaveNote();
  const { completionId, isCompletedNow, taskId } = item;

  // Writing a note on an open task also completes it.
  const handleSaveNote = (note: string) =>
    completionId
      ? saveNote.mutate({ completionId, note })
      : toggleTask.mutate({ isCompleted: true, note, taskId });

  return (
    <SheetContent
      title={item.title}
      description={
        <span className="flex items-center gap-3">
          <AttributeLabel name={item.attributeName} />
          {getCadenceLabel(item.cadence)}
        </span>
      }
    >
      <SheetBody>
        {item.description ? <p className="text-sm">{item.description}</p> : null}
        {item.recentPeriods ? (
          <div className="flex items-end justify-between rounded-lg bg-muted px-4 py-3.5">
            <div>
              <p className="text-[13px] text-muted-foreground">Current streak</p>
              <p className="text-lg font-semibold tabular-nums">
                {formatPeriods(item.streak ?? 0, item.cadence)}
              </p>
            </div>
            <RhythmStrip
              cadence={item.cadence}
              periods={item.recentPeriods}
              className="h-8 gap-1.5 *:w-1.5"
            />
          </div>
        ) : null}
        <NoteForm
          key={item.note}
          note={item.note}
          isPending={saveNote.isPending || toggleTask.isPending}
          onSave={handleSaveNote}
        />
      </SheetBody>
      <SheetFooter>
        <Button
          variant={isCompletedNow ? "outline" : "primary"}
          onClick={() =>
            toggleTask.mutate({ isCompleted: !isCompletedNow, taskId })
          }
        >
          {isCompletedNow ? "Mark as not done" : "Mark as done"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            onClose();
            editTask(taskId);
          }}
        >
          Edit task
        </Button>
      </SheetFooter>
    </SheetContent>
  );
}
