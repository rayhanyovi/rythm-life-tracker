"use client";

import { createContext, useContext } from "react";

import { TaskForm } from "@/components/tasks/task-form";
import { Sheet, SheetBody, SheetContent } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useAttributes, useTask } from "@/hooks/queries";
import { useDetail } from "@/hooks/use-detail";

type Composer = {
  createTask: () => void;
  editTask: (taskId: string) => void;
};

const ComposerContext = createContext<Composer | null>(null);

export function useTaskComposer() {
  const composer = useContext(ComposerContext);

  if (!composer) {
    throw new Error("useTaskComposer needs a <TaskComposer> above it.");
  }

  return composer;
}

/** Makes the task form available from every screen, for new and existing tasks. */
export function TaskComposer({ children }: { children: React.ReactNode }) {
  const { close, isOpen, open, value } = useDetail<{ taskId: string | null }>();
  const taskId = value?.taskId ?? null;

  return (
    <ComposerContext
      value={{
        createTask: () => open({ taskId: null }),
        editTask: (id) => open({ taskId: id }),
      }}
    >
      {children}
      <Sheet open={isOpen} onOpenChange={(next) => !next && close()}>
        <SheetContent title={taskId ? "Edit task" : "New task"}>
          <ComposerContent taskId={taskId} onClose={close} />
        </SheetContent>
      </Sheet>
    </ComposerContext>
  );
}

function ComposerContent({
  onClose,
  taskId,
}: {
  onClose: () => void;
  taskId: string | null;
}) {
  const attributes = useAttributes();
  const task = useTask(taskId);
  const error = attributes.error ?? task.error;

  if (error) {
    return (
      <SheetBody className="text-sm text-muted-foreground">
        {error.message}
      </SheetBody>
    );
  }

  if (!attributes.data || (taskId && !task.data)) {
    return (
      <SheetBody>
        <Skeleton className="h-10" />
        <Skeleton className="h-20" />
        <Skeleton className="h-10" />
      </SheetBody>
    );
  }

  return (
    <TaskForm
      attributes={attributes.data}
      task={task.data?.task ?? null}
      onClose={onClose}
    />
  );
}
