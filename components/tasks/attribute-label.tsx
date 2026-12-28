import { getAttributeColor } from "@/lib/attribute-colors";

export function AttributeDot({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="size-2 shrink-0 rounded-full"
      style={{ backgroundColor: getAttributeColor(name) }}
    />
  );
}

export function AttributeLabel({ name }: { name: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5">
      <AttributeDot name={name} />
      {name}
    </span>
  );
}
