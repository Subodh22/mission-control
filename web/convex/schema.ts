import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// Mission Control (MVP) schema inspired by pbteja1998's "Mission Control".
// Start minimal; evolve as workflows stabilize.

export default defineSchema({
  agents: defineTable({
    name: v.string(),
    role: v.string(),
    status: v.union(v.literal("idle"), v.literal("active"), v.literal("blocked")),
    // For OpenClaw integration later:
    sessionKey: v.optional(v.string()),
    currentTaskId: v.optional(v.id("tasks")),
  })
    .index("by_name", ["name"]) // convenience
    .index("by_status", ["status"]),

  tasks: defineTable({
    title: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("inbox"),
      v.literal("assigned"),
      v.literal("in_progress"),
      v.literal("review"),
      v.literal("done"),
      v.literal("blocked"),
    ),
    assigneeIds: v.array(v.id("agents")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"]) // kanban
    .index("by_updatedAt", ["updatedAt"]),

  messages: defineTable({
    taskId: v.id("tasks"),
    fromAgentId: v.id("agents"),
    content: v.string(),
    createdAt: v.number(),
  })
    .index("by_task", ["taskId"]) // thread
    .index("by_task_createdAt", ["taskId", "createdAt"]),

  activities: defineTable({
    type: v.string(),
    agentId: v.optional(v.id("agents")),
    message: v.string(),
    createdAt: v.number(),
  }).index("by_createdAt", ["createdAt"]),

  documents: defineTable({
    title: v.string(),
    content: v.string(),
    type: v.string(),
    taskId: v.optional(v.id("tasks")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_task", ["taskId"])
    .index("by_updatedAt", ["updatedAt"]),

  notifications: defineTable({
    mentionedAgentId: v.id("agents"),
    content: v.string(),
    delivered: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_delivered", ["delivered"])
    .index("by_agent_delivered", ["mentionedAgentId", "delivered"]),
});
