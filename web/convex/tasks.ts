import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const Status = v.union(
  v.literal("inbox"),
  v.literal("assigned"),
  v.literal("in_progress"),
  v.literal("review"),
  v.literal("done"),
  v.literal("blocked"),
);

export const listByStatus = query({
  args: { status: Status },
  handler: async (ctx, args) => {
    return await ctx.db.query("tasks").withIndex("by_status", (q) => q.eq("status", args.status)).collect();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    assigneeIds: v.optional(v.array(v.id("agents"))),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const id = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      status: (args.assigneeIds?.length ? "assigned" : "inbox") as any,
      assigneeIds: args.assigneeIds ?? [],
      createdAt: now,
      updatedAt: now,
    });

    await ctx.db.insert("activities", {
      type: "task_created",
      agentId: undefined,
      message: `Task created: ${args.title}`,
      createdAt: now,
    });

    return id;
  },
});

export const updateStatus = mutation({
  args: { id: v.id("tasks"), status: Status },
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.id, { status: args.status as any, updatedAt: now });
    await ctx.db.insert("activities", {
      type: "task_status_updated",
      agentId: undefined,
      message: `Task moved to ${args.status}`,
      createdAt: now,
    });
  },
});
