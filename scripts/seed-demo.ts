import { TaskCadence, TaskKind } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

import { seedDefaultAttributes } from "@/lib/attributes";
import { db } from "@/lib/db";
import {
  getCurrentLocalDate,
  getPeriodKeyForDate,
  shiftPeriodDate,
} from "@/lib/periods";

const DEMO_ACCOUNT = {
  email: "demo@rythm.local",
  name: "Demo User",
  password: "demo12345",
};

type DemoTask = {
  attribute: string;
  cadence: TaskCadence | null;
  /** Periods back from now (0 = current one), with an optional note. */
  completions: [periodsAgo: number, note?: string][];
  description: string;
  title: string;
};

const DEMO_TASKS: DemoTask[] = [
  {
    attribute: "Spiritual",
    cadence: TaskCadence.DAILY,
    title: "Morning prayer",
    description: "Ten quiet minutes before opening the laptop.",
    completions: [
      [6],
      [5],
      [4],
      [2, "Started the day without opening chat first."],
      [1, "Kept it short and consistent."],
      [0, "Done before breakfast."],
    ],
  },
  {
    attribute: "Finance",
    cadence: TaskCadence.DAILY,
    title: "Check expenses",
    description: "Review what went out today and keep spending visible.",
    completions: [[5], [3], [1, "Logged all food delivery spending."]],
  },
  {
    attribute: "Health",
    cadence: TaskCadence.DAILY,
    title: "20 minute workout",
    description: "Short workout that is easy to repeat every day.",
    completions: [[4], [3], [2, "Mobility only."], [1, "Upper body."]],
  },
  {
    attribute: "Career",
    cadence: TaskCadence.WEEKLY,
    title: "Plan the week",
    description: "Reset the week before it drifts.",
    completions: [
      [3],
      [1, "Last week priorities were realistic."],
      [0, "This week has only three main pushes."],
    ],
  },
  {
    attribute: "Relationship",
    cadence: TaskCadence.WEEKLY,
    title: "Date night",
    description: "Protect time that is not multitasked away.",
    completions: [[2, "Simple dinner out."], [1]],
  },
  {
    attribute: "Personal Growth",
    cadence: TaskCadence.MONTHLY,
    title: "Read one chapter",
    description: "Finish one meaningful book chapter this month.",
    completions: [[1, "Finished the first chapter last month."]],
  },
  {
    attribute: "Career",
    cadence: null,
    title: "Update portfolio",
    description: "Add the latest project and refresh the summary.",
    completions: [],
  },
];

async function ensureDemoUser() {
  const { email, name, password } = DEMO_ACCOUNT;
  const user = await db.user.upsert({
    where: { email },
    update: { emailVerified: true, name },
    create: { id: "seed-demo-user", email, emailVerified: true, name },
  });
  const passwordHash = await hashPassword(password);
  const account = await db.account.findFirst({
    where: { providerId: "credential", userId: user.id },
  });

  if (account) {
    await db.account.update({
      where: { id: account.id },
      data: { password: passwordHash },
    });
  } else {
    await db.account.create({
      data: {
        id: "seed-demo-credential-account",
        accountId: user.id,
        password: passwordHash,
        providerId: "credential",
        userId: user.id,
      },
    });
  }

  return user;
}

async function resetDemoData(userId: string) {
  await db.taskCompletion.deleteMany({ where: { userId } });
  await db.task.deleteMany({ where: { userId } });
  await db.attribute.deleteMany({ where: { userId } });
}

async function seedDemoTasks(userId: string) {
  const { attributes } = await seedDefaultAttributes(userId);
  const attributeIds = new Map(attributes.map(({ id, name }) => [name, id]));
  const now = new Date();

  for (const { attribute, cadence, completions, description, title } of DEMO_TASKS) {
    const attributeId = attributeIds.get(attribute);

    if (!attributeId) {
      throw new Error(`Missing starter attribute: ${attribute}.`);
    }

    await db.task.create({
      data: {
        userId,
        attributeId,
        title,
        description,
        cadence,
        taskKind: cadence ? TaskKind.RECURRING : TaskKind.TODO,
        dueDate: cadence ? null : now,
        completions: {
          create: completions.map(([periodsAgo, note]) => {
            const period = cadence ?? TaskCadence.ONCE;
            const date =
              periodsAgo === 0
                ? now
                : shiftPeriodDate(period, getCurrentLocalDate(now), -periodsAgo);

            return {
              userId,
              cadence: period,
              completedAt: date,
              note: note ?? null,
              periodKey: getPeriodKeyForDate(period, date),
            };
          }),
        },
      },
    });
  }

  return { attributeCount: attributes.length, taskCount: DEMO_TASKS.length };
}

async function main() {
  const user = await ensureDemoUser();

  await resetDemoData(user.id);

  const { attributeCount, taskCount } = await seedDemoTasks(user.id);

  console.log("Demo seed complete.");
  console.log(`- email: ${DEMO_ACCOUNT.email}`);
  console.log(`- password: ${DEMO_ACCOUNT.password}`);
  console.log(`- attributes: ${attributeCount}`);
  console.log(`- tasks: ${taskCount}`);
}

main()
  .catch((error) => {
    console.error("Demo seed failed.");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
