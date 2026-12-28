"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Pencil, Trash2 } from "lucide-react";

import { AttributeDot } from "@/components/tasks/attribute-label";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Input } from "@/components/ui/input";
import { useDeleteAttribute, useRenameAttribute } from "@/hooks/mutations";
import type { ReorderListResult } from "@/hooks/use-reorder-list";
import type { Attribute } from "@/lib/api-types";
import { cn } from "@/lib/utils";

export function AttributeRow({
  attribute,
  isBusy,
  nextId,
  previousId,
  reorder,
}: {
  attribute: Attribute;
  isBusy: boolean;
  nextId: string | undefined;
  previousId: string | undefined;
  reorder: ReorderListResult;
}) {
  const { id, name } = attribute;
  const [isEditing, setIsEditing] = useState(false);
  const deleteAttribute = useDeleteAttribute();
  const { dragState, reorderByTarget } = reorder;
  const isDropTarget = dragState?.overId === id && dragState.id !== id;

  if (isEditing) {
    return (
      <li className="flex min-h-14 items-center">
        <RenameForm attribute={attribute} onClose={() => setIsEditing(false)} />
      </li>
    );
  }

  return (
    <li
      data-reorder-id={id}
      onDragOver={(event) => reorder.handleNativeDragOver(event, id)}
      onDrop={(event) => reorder.handleNativeDrop(event, id)}
      className={cn(
        "flex min-h-14 items-center gap-1 transition-colors",
        dragState?.id === id && "opacity-50",
        isDropTarget && "bg-accent",
      )}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        draggable={!isBusy}
        disabled={isBusy}
        onDragStart={(event) => reorder.handleNativeDragStart(event, id)}
        onDragEnd={reorder.handleNativeDragEnd}
        onPointerDown={(event) => reorder.handlePointerDragStart(event, id)}
        className="cursor-grab! touch-none active:cursor-grabbing!"
      >
        <GripVertical />
        <span className="sr-only">Drag to reorder {name}</span>
      </Button>
      <span className="flex min-w-0 flex-1 items-center gap-3 pl-1 text-[15px] font-medium">
        <AttributeDot name={name} />
        <span className="truncate">{name}</span>
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={isBusy || !previousId}
        onClick={() => previousId && reorderByTarget(id, previousId)}
      >
        <ArrowUp />
        <span className="sr-only">Move {name} up</span>
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={isBusy || !nextId}
        onClick={() => nextId && reorderByTarget(id, nextId)}
      >
        <ArrowDown />
        <span className="sr-only">Move {name} down</span>
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => setIsEditing(true)}>
        <Pencil />
        <span className="sr-only">Rename {name}</span>
      </Button>
      <ConfirmButton
        variant="ghost"
        size="icon-sm"
        title={`Delete "${name}"?`}
        description="Only attributes without tasks can be deleted."
        confirmLabel="Delete"
        disabled={deleteAttribute.isPending}
        onConfirm={() => deleteAttribute.mutate(id)}
      >
        <Trash2 />
        <span className="sr-only">Delete {name}</span>
      </ConfirmButton>
    </li>
  );
}

function RenameForm({
  attribute: { id, name },
  onClose,
}: {
  attribute: Attribute;
  onClose: () => void;
}) {
  const renameAttribute = useRenameAttribute();
  const [draft, setDraft] = useState(name);

  return (
    <form
      className="flex w-full gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        renameAttribute.mutate(
          { id, name: draft.trim() },
          { onSuccess: onClose },
        );
      }}
    >
      <Input
        autoFocus
        required
        aria-label={`New name for ${name}`}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
        className="h-9"
      />
      <Button
        type="submit"
        className="h-9"
        disabled={renameAttribute.isPending || !draft.trim()}
      >
        Save
      </Button>
      <Button variant="ghost" className="h-9" onClick={onClose}>
        Cancel
      </Button>
    </form>
  );
}
