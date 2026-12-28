import { AttributeLabel } from "@/components/tasks/attribute-label";
import { RhythmStrip } from "@/components/tasks/rhythm-strip";
import { TaskRow } from "@/components/tasks/task-row";
import { Checkbox } from "@/components/ui/checkbox";
import type { TodayItem } from "@/lib/api-types";
import { formatDateKey } from "@/lib/format";

export type TodayTaskItem = Pick<
  TodayItem,
  | "attributeName"
  | "cadence"
  | "dueDate"
  | "isActive"
  | "isCompletedNow"
  | "note"
  | "recentPeriods"
  | "title"
>;

function getHint({ dueDate, isActive, note }: TodayTaskItem) {
  if (note) {
    return note;
  }

  if (!isActive) {
    return "Inactive";
  }

  return dueDate ? `Due ${formatDateKey(dueDate)}` : null;
}

export function TodayTask({
  item,
  onOpen,
  onToggle,
}: {
  item: TodayTaskItem;
  onOpen: () => void;
  onToggle: (isCompleted: boolean) => void;
}) {
  const hint = getHint(item);

  return (
    <TaskRow
      title={item.title}
      isDimmed={item.isCompletedNow}
      onOpen={onOpen}
      leading={
        <Checkbox
          aria-label={`Mark "${item.title}" as done`}
          checked={item.isCompletedNow}
          onCheckedChange={(checked) => onToggle(checked === true)}
        />
      }
      meta={
        <>
          <AttributeLabel name={item.attributeName} />
          {hint ? <span className="truncate">{hint}</span> : null}
        </>
      }
      trailing={
        item.recentPeriods ? (
          <RhythmStrip cadence={item.cadence} periods={item.recentPeriods} />
        ) : null
      }
    />
  );
}
