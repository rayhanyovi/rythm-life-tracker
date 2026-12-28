/**
 * Stand-in for the Prisma client in route tests. It understands the small
 * subset of query options the app uses, so tests exercise the real `lib/` code.
 */
type Row = Record<string, unknown> & { id: string };
type Where = Record<string, unknown>;
type Direction = "asc" | "desc";
type OrderBy = Record<string, Direction | Record<string, Direction>>;

type Query = {
  data?: Record<string, unknown>;
  include?: Record<string, unknown>;
  orderBy?: OrderBy | OrderBy[];
  take?: number;
  where?: Where;
};

const OPERATORS: Record<string, (value: unknown, operand: unknown) => boolean> = {
  contains: (value, operand) =>
    String(value ?? "").toLowerCase().includes(String(operand).toLowerCase()),
  gte: (value, operand) => value !== null && compare(value, operand) >= 0,
  in: (value, operand) => (operand as unknown[]).includes(value),
  lt: (value, operand) => value !== null && compare(value, operand) < 0,
  lte: (value, operand) => value !== null && compare(value, operand) <= 0,
};

function comparable(value: unknown) {
  return value instanceof Date ? value.getTime() : (value as number | string);
}

function compare(left: unknown, right: unknown) {
  const [a, b] = [comparable(left), comparable(right)];

  return a === b ? 0 : a < b ? -1 : 1;
}

function matches(row: Record<string, unknown>, where: Where = {}): boolean {
  return Object.entries(where).every(([key, expected]) => {
    if (expected === undefined) {
      return true;
    }

    if (key === "OR") {
      return (expected as Where[]).some((condition) => matches(row, condition));
    }

    const value = row[key];

    if (typeof expected !== "object" || expected === null || expected instanceof Date) {
      return compare(value, expected) === 0;
    }

    // Compound unique keys are named after their fields.
    if (!(key in row)) {
      return matches(row, expected as Where);
    }

    if (typeof value === "object" && value !== null && !(value instanceof Date)) {
      return matches(value as Record<string, unknown>, expected as Where);
    }

    return Object.entries(expected)
      .filter(([operator]) => operator in OPERATORS)
      .every(([operator, operand]) => OPERATORS[operator](value, operand));
  });
}

function sortRows<T extends Record<string, unknown>>(rows: T[], orderBy?: Query["orderBy"]) {
  const rules = [orderBy ?? []].flat().flatMap((rule) => Object.entries(rule));

  return [...rows].sort((left, right) => {
    for (const [key, rule] of rules) {
      const [field, direction] =
        typeof rule === "string" ? [null, rule] : Object.entries(rule)[0];
      const read = (row: Record<string, unknown>) =>
        field ? (row[key] as Record<string, unknown>)[field] : row[key];
      const result = compare(read(left), read(right));

      if (result !== 0) {
        return direction === "asc" ? result : -result;
      }
    }

    return 0;
  });
}

function createTable(
  prefix: string,
  withRelations: (row: Row) => Row = (row) => row,
) {
  const rows: Row[] = [];
  let counter = 0;

  const find = ({ orderBy, take, where }: Query = {}) =>
    sortRows(
      rows.map(withRelations).filter((row) => matches(row, where)),
      orderBy,
    ).slice(0, take);

  const insert = (data: Record<string, unknown> = {}) => {
    const now = new Date();
    const row = {
      ...data,
      id: `${prefix}_${++counter}`,
      createdAt: now,
      updatedAt: now,
    };

    rows.push(row);

    return withRelations(row);
  };

  const table = {
    count: async (query?: Query) => find(query).length,
    create: async ({ data }: Query) => insert(data),
    createMany: async ({ data }: { data: Record<string, unknown>[] }) => ({
      count: data.map(insert).length,
    }),
    delete: async ({ where }: Query) => {
      const [match] = find({ where });

      rows.splice(
        rows.findIndex(({ id }) => id === match.id),
        1,
      );

      return match;
    },
    findFirst: async (query?: Query) => find(query)[0] ?? null,
    findMany: async (query?: Query) => find(query),
    findUnique: async (query?: Query) => find(query)[0] ?? null,
    update: async ({ data = {}, where }: Query) => {
      const [match] = find({ where });
      const row = rows.find(({ id }) => id === match.id)!;

      Object.assign(
        row,
        Object.fromEntries(
          Object.entries(data).filter(([, value]) => value !== undefined),
        ),
      );

      return withRelations(row);
    },
    upsert: async ({
      create,
      update,
      where,
    }: Query & {
      create: Record<string, unknown>;
      update: Record<string, unknown>;
    }) =>
      find({ where }).length > 0
        ? table.update({ data: update, where })
        : insert(create),
  };

  return { rows, table };
}

export function createInMemoryAppDb() {
  const attributes = createTable("attribute");
  const findAttribute = (id: unknown) =>
    attributes.rows.find((attribute) => attribute.id === id);

  const tasks = createTable("task", (task) => ({
    ...task,
    attribute: findAttribute(task.attributeId),
  }));
  const taskCompletions = createTable("completion", (completion) => {
    const task = tasks.rows.find(({ id }) => id === completion.taskId);

    return {
      ...completion,
      task: { ...task, attribute: findAttribute(task?.attributeId) },
    };
  });

  return {
    db: {
      $transaction: (operations: Promise<unknown>[]) => Promise.all(operations),
      attribute: attributes.table,
      task: tasks.table,
      taskCompletion: taskCompletions.table,
    },
    reset() {
      attributes.rows.length = 0;
      tasks.rows.length = 0;
      taskCompletions.rows.length = 0;
    },
  };
}
