"use client";

import { AttributeLabel } from "@/components/tasks/attribute-label";
import { useTaskComposer } from "@/components/tasks/task-composer";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Sheet, SheetBody, SheetContent, SheetFooter } from "@/components/ui/sheet";
import { useDeleteTask } from "@/hooks/mutations";
import type { Detail } from "@/hooks/use-detail";
import type { TaskRecord } from "@/lib/api-types";
import { formatDateKey, getCadenceLabel } from "@/lib/format";

export function TaskSheet({
  detail: { close, isOpen, value },
}: {
  detail: Detail<TaskRecord>;
}) {
  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && close()}>
      {value ? <TaskSheetContent task={value} onClose={close} /> : null}
    </Sheet>
  );
}

function TaskSheetContent({
  onClose,
  task,
}: {
  onClose: () => void;
  task: TaskRecord;
}) {
  const { editTask } = useTaskComposer();
  const deleteTask = useDeleteTask();
  const facts = [
    { label: "Repeats", value: task.cadence ? getCadenceLabel(task.cadence) : "Once" },
    { label: "Due", value: task.dueDate && formatDateKey(task.dueDate) },
    { label: "Status", value: task.isActive ? "Active" : "Inactive" },
    { label: "Added", value: formatDateKey(task.createdAt.slice(0, 10)) },
  ];

  return (
    <SheetContent
      title={task.title}
      description={<AttributeLabel name={task.attributeName} />}
    >
      <SheetBody>
        {task.description ? <p className="text-sm">{task.description}</p> : null}
        <dl className="divide-y border-y text-sm">
          {facts.map(({ label, value }) =>
            value ? (
              <div key={label} className="flex justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd>{value}</dd>
              </div>
            ) : null,
          )}
        </dl>
      </SheetBody>
      <SheetFooter>
        <Button
          variant="outline"
          onClick={() => {
            onClose();
            editTask(task.id);
          }}
        >
          Edit task
        </Button>
        <ConfirmButton
          className="ml-auto"
          title={`Delete "${task.title}"?`}
          description="Its whole completion history is deleted too. To only hide it from Today, make it inactive instead."
          confirmLabel="Delete task"
          disabled={deleteTask.isPending}
          onConfirm={() => deleteTask.mutate(task.id, { onSuccess: onClose })}
        >
          Delete
        </ConfirmButton>
      </SheetFooter>
    </SheetContent>
  );
}
