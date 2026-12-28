"use client";

import Link from "next/link";
import { useState } from "react";

import { AttributeLabel } from "@/components/tasks/attribute-label";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SheetBody, SheetFooter } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useSaveTask } from "@/hooks/mutations";
import type { Attribute, RecurringCadence, TaskRecord } from "@/lib/api-types";
import { CADENCE_LABELS } from "@/lib/format";

const KIND_OPTIONS = [
  { label: "Recurring", value: "RECURRING" },
  { label: "To-do", value: "TODO" },
] as const;

const CADENCE_OPTIONS = (["DAILY", "WEEKLY", "MONTHLY"] as const).map(
  (value) => ({ label: CADENCE_LABELS[value], value }),
);

function getInitialValues(task: TaskRecord | null, attributes: Attribute[]) {
  return {
    attributeId: task?.attributeId ?? attributes[0]?.id ?? "",
    cadence: (task?.cadence ?? "DAILY") as RecurringCadence,
    description: task?.description ?? "",
    dueDate: task?.dueDate ?? "",
    isActive: task?.isActive ?? true,
    kind: (task?.taskKind ?? "RECURRING") as "RECURRING" | "TODO",
    title: task?.title ?? "",
  };
}

export function TaskForm({
  attributes,
  onClose,
  task,
}: {
  attributes: Attribute[];
  onClose: () => void;
  task: TaskRecord | null;
}) {
  const saveTask = useSaveTask();
  const [values, setValues] = useState(() => getInitialValues(task, attributes));
  const isTodo = values.kind === "TODO";
  const update = (changes: Partial<typeof values>) =>
    setValues((current) => ({ ...current, ...changes }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    saveTask.mutate(
      {
        id: task?.id ?? null,
        input: {
          attributeId: values.attributeId,
          title: values.title,
          description: values.description || null,
          isActive: values.isActive,
          ...(!task && { taskKind: values.kind }),
          ...(isTodo
            ? { dueDate: values.dueDate || (task ? null : undefined) }
            : { cadence: values.cadence }),
        },
      },
      { onSuccess: onClose },
    );
  };

  if (attributes.length === 0) {
    return (
      <SheetBody>
        <Alert title="Add an attribute first">
          Every task belongs to an area of your life, such as Health or Career.{" "}
          <Link
            href="/attributes"
            onClick={onClose}
            className="font-medium underline underline-offset-4"
          >
            Go to Attributes
          </Link>
        </Alert>
      </SheetBody>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <SheetBody>
        <Field label="Title" htmlFor="task-title">
          <Input
            id="task-title"
            required
            autoComplete="off"
            value={values.title}
            onChange={(event) => update({ title: event.target.value })}
            placeholder="Read 10 pages"
          />
        </Field>

        {task ? null : (
          <Segmented
            label="Type"
            name="task-kind"
            options={KIND_OPTIONS}
            value={values.kind}
            onChange={(kind) => update({ kind })}
          />
        )}

        {isTodo ? (
          <Field
            label="Due date"
            htmlFor="task-due-date"
            hint="It shows on Today from this date. Without one it stays in Lists."
          >
            <Input
              id="task-due-date"
              type="date"
              value={values.dueDate}
              onChange={(event) => update({ dueDate: event.target.value })}
            />
          </Field>
        ) : (
          <Segmented
            label="Repeats"
            name="task-cadence"
            options={CADENCE_OPTIONS}
            value={values.cadence}
            onChange={(cadence) => update({ cadence })}
          />
        )}

        <Field label="Attribute" htmlFor="task-attribute">
          <Select
            value={values.attributeId}
            onValueChange={(attributeId) => update({ attributeId })}
          >
            <SelectTrigger id="task-attribute">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {attributes.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  <AttributeLabel name={name} />
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>

        <Field label="Description" htmlFor="task-description">
          <Textarea
            id="task-description"
            value={values.description}
            onChange={(event) => update({ description: event.target.value })}
            placeholder="Optional"
          />
        </Field>

        {task ? (
          <label className="flex items-center gap-3 text-sm">
            <Checkbox
              checked={values.isActive}
              onCheckedChange={(checked) => update({ isActive: checked === true })}
            />
            Active
            <span className="text-muted-foreground">
              Inactive tasks stay out of Today.
            </span>
          </label>
        ) : null}

        {saveTask.error ? (
          <Alert variant="destructive" title={saveTask.error.message} />
        ) : null}
      </SheetBody>
      <SheetFooter>
        <Button type="submit" disabled={saveTask.isPending}>
          {task ? "Save changes" : "Add task"}
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </SheetFooter>
    </form>
  );
}
