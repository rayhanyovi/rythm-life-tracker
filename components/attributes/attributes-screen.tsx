"use client";

import { useState } from "react";

import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { QueryView } from "@/components/app/query-view";
import { AttributeRow } from "@/components/attributes/attribute-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateAttribute,
  useReorderAttributes,
  useSeedAttributes,
} from "@/hooks/mutations";
import { useAttributes } from "@/hooks/queries";
import { useReorderList } from "@/hooks/use-reorder-list";
import type { Attribute } from "@/lib/api-types";
import { DEFAULT_ATTRIBUTE_NAMES } from "@/lib/attribute-defaults";

export function AttributesScreen() {
  const attributes = useAttributes();

  return (
    <>
      <PageHeader
        title="Attributes"
        description="The areas of life your tasks belong to."
      />
      <CreateAttributeForm />
      <QueryView query={attributes}>
        {(data) => (
          <>
            {data.length === 0 ? (
              <EmptyState title="No attributes yet">
                Add your own above, or begin with the starter set.
              </EmptyState>
            ) : (
              <AttributeList attributes={data} />
            )}
            <StarterAttributes attributes={data} />
          </>
        )}
      </QueryView>
    </>
  );
}

function CreateAttributeForm() {
  const createAttribute = useCreateAttribute();
  const [name, setName] = useState("");

  return (
    <form
      className="mb-6 flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        createAttribute.mutate(name.trim(), { onSuccess: () => setName("") });
      }}
    >
      <Input
        required
        aria-label="New attribute name"
        placeholder="New attribute, such as Home"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Button type="submit" disabled={createAttribute.isPending || !name.trim()}>
        Add
      </Button>
    </form>
  );
}

function AttributeList({ attributes }: { attributes: Attribute[] }) {
  const { isPending, mutate: saveOrder } = useReorderAttributes();
  const reorder = useReorderList(attributes, saveOrder, isPending);

  return (
    <ul className="divide-y border-y">
      {attributes.map((attribute, index) => (
        <AttributeRow
          key={attribute.id}
          attribute={attribute}
          isBusy={isPending}
          nextId={attributes[index + 1]?.id}
          previousId={attributes[index - 1]?.id}
          reorder={reorder}
        />
      ))}
    </ul>
  );
}

function StarterAttributes({ attributes }: { attributes: Attribute[] }) {
  const seedAttributes = useSeedAttributes();
  const existing = new Set(attributes.map(({ name }) => name));
  const missing = DEFAULT_ATTRIBUTE_NAMES.filter((name) => !existing.has(name));

  if (missing.length === 0) {
    return null;
  }

  return (
    <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-muted px-4 py-3.5 text-sm">
      <p className="text-muted-foreground">
        From the starter set: {missing.join(", ")}
      </p>
      <Button
        variant="outline"
        size="sm"
        disabled={seedAttributes.isPending}
        onClick={() => seedAttributes.mutate(undefined)}
      >
        {missing.length === 1 ? "Add it" : "Add all"}
      </Button>
    </div>
  );
}
