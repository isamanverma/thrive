// @ts-nocheck
// Minimal mocked prisma client for Jest tests used by server routes

const _prisma: any = {};
_prisma.user = {
  findUnique: jest.fn(async (_opts: any) => null),
  create: jest.fn(async (opts: any) => ({ id: "user-1", ...opts.data })),
  update: jest.fn(async (opts: any) => ({ id: "user-1", ...opts.data })),
};
_prisma.mealEntry = {
  findMany: jest.fn(async (_opts: any) => []),
  findFirst: jest.fn(async (_opts: any) => null),
  create: jest.fn(async (opts: any) => ({ id: "meal-1", ...opts.data })),
  update: jest.fn(async (opts: any) => ({ id: "meal-1", ...opts.data })),
  deleteMany: jest.fn(async (_opts: any) => ({ count: 0 })),
  count: jest.fn(async (_opts: any) => 0),
};
_prisma.exercisePlan = {
  findMany: jest.fn(async () => []),
  findFirst: jest.fn(async () => null),
  count: jest.fn(async () => 0),
  create: jest.fn(async (opts: any) => ({ id: "plan-1", ...opts.data })),
  update: jest.fn(async (opts: any) => ({ id: "plan-1", ...opts.data })),
  updateMany: jest.fn(async () => ({ count: 0 })),
  deleteMany: jest.fn(async () => ({ count: 0 })),
};
_prisma.exercisePlanItem = {
  findFirst: jest.fn(async () => null),
  update: jest.fn(async (opts: any) => ({ id: "item-1", ...opts.data })),
  updateMany: jest.fn(async () => ({ count: 0 })),
  deleteMany: jest.fn(async () => ({ count: 0 })),
};
_prisma.exerciseCompletion = {
  upsert: jest.fn(async (opts: any) => ({ id: "completion-1", ...opts.create })),
  deleteMany: jest.fn(async () => ({ count: 0 })),
};
_prisma.exerciseActivity = {
  findMany: jest.fn(async (_opts: any) => []),
  findFirst: jest.fn(async (_opts: any) => null),
  create: jest.fn(async (opts: any) => ({
    id: "activity-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...opts.data,
  })),
  update: jest.fn(async (opts: any) => ({
    id: "activity-1",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...opts.data,
  })),
  updateMany: jest.fn(async () => ({ count: 1 })),
  deleteMany: jest.fn(async () => ({ count: 1 })),
  count: jest.fn(async () => 0),
};
_prisma.notification = {
  findMany: jest.fn(async () => []),
  count: jest.fn(async () => 0),
  create: jest.fn(async (opts: any) => ({
    id: "notification-1",
    readAt: null,
    createdAt: new Date(),
    ...opts.data,
  })),
  upsert: jest.fn(async (opts: any) => ({
    id: "notification-1",
    readAt: null,
    createdAt: new Date(),
    ...opts.create,
  })),
  updateMany: jest.fn(async () => ({ count: 0 })),
  findFirst: jest.fn(async () => null),
};
_prisma.emailLog = {
  findUnique: jest.fn(async () => null),
  findMany: jest.fn(async () => []),
  create: jest.fn(async (opts: any) => ({ id: "email-log-1", ...opts.data })),
  updateMany: jest.fn(async () => ({ count: 1 })),
  deleteMany: jest.fn(async () => ({ count: 1 })),
};
_prisma.appLog = {
  create: jest.fn(async (opts: any) => ({ id: "app-log-1", ...opts.data })),
  findMany: jest.fn(async () => []),
  count: jest.fn(async () => 0),
  deleteMany: jest.fn(async () => ({ count: 0 })),
};
_prisma.$queryRaw = jest.fn(async () => 1);
_prisma.$transaction = jest.fn(async (fn: any) => {
  // Basic transaction wrapper that calls the passed function with a mock tx equal to prisma
  return await fn(_prisma as any);
});

export const prisma = _prisma;
export default prisma;
