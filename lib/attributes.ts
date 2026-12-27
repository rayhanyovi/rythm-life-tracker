import { Prisma } from "@prisma/client";

import { DEFAULT_ATTRIBUTE_NAMES } from "@/lib/attribute-defaults";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/http";

export async function findOwnedAttribute(userId: string, id: string) {
  const attribute = await db.attribute.findFirst({ where: { id, userId } });

  if (!attribute) {
    throw new ApiError(404, "Attribute not found.");
  }

  return attribute;
}

export async function listAttributes(userId: string) {
  const attributes = await db.attribute.findMany({
    where: { userId },
    orderBy: { sortOrder: "asc" },
  });

  return attributes.map(({ id, name, sortOrder }) => ({ id, name, sortOrder }));
}

export async function createAttribute(userId: string, name: string) {
  const last = await db.attribute.findFirst({
    where: { userId },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  return withUniqueName(() =>
    db.attribute.create({
      data: { userId, name, sortOrder: (last?.sortOrder ?? -1) + 1 },
    }),
  );
}

export async function renameAttribute(userId: string, id: string, name: string) {
  const attribute = await findOwnedAttribute(userId, id);

  return withUniqueName(() =>
    db.attribute.update({ where: { id: attribute.id }, data: { name } }),
  );
}

export async function deleteAttribute(userId: string, id: string) {
  const attribute = await findOwnedAttribute(userId, id);
  const taskCount = await db.task.count({
    where: { userId, attributeId: attribute.id },
  });

  if (taskCount > 0) {
    throw new ApiError(
      409,
      `Attribute cannot be deleted while ${taskCount === 1 ? "1 task still uses" : `${taskCount} tasks still use`} it.`,
    );
  }

  await db.attribute.delete({ where: { id: attribute.id } });
}

export async function reorderAttributes(userId: string, orderedIds: string[]) {
  const existing = await listAttributes(userId);
  const requested = new Set(orderedIds);

  if (
    requested.size !== orderedIds.length ||
    existing.length !== orderedIds.length ||
    existing.some(({ id }) => !requested.has(id))
  ) {
    throw new ApiError(
      400,
      "Reorder must include every Attribute in this workspace.",
    );
  }

  await db.$transaction(
    orderedIds.map((id, sortOrder) =>
      db.attribute.update({ where: { id }, data: { sortOrder } }),
    ),
  );

  return listAttributes(userId);
}

/** Adds whichever starter attributes the user does not have yet. */
export async function seedDefaultAttributes(userId: string) {
  const existing = await listAttributes(userId);
  const existingNames = new Set(existing.map(({ name }) => name));
  const createdNames = DEFAULT_ATTRIBUTE_NAMES.filter(
    (name) => !existingNames.has(name),
  );

  if (createdNames.length > 0) {
    const firstSortOrder = (existing.at(-1)?.sortOrder ?? -1) + 1;

    await db.attribute.createMany({
      data: createdNames.map((name, index) => ({
        userId,
        name,
        sortOrder: firstSortOrder + index,
      })),
      skipDuplicates: true,
    });
  }

  return { attributes: await listAttributes(userId), createdNames };
}

async function withUniqueName<T>(write: () => Promise<T>) {
  try {
    return await write();
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ApiError(409, "You already have an attribute with that name.");
    }

    throw error;
  }
}
