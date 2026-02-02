import { mutation } from "./_generated/server";

// Run once after Convex is configured:
// npx convex run seed:run
export const run = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();

    const existing = await ctx.db.query("agents").collect();
    if (existing.length > 0) {
      return { ok: true, message: "Agents already exist; skipping seed." };
    }

    const agents = [
      { name: "MBeast", role: "Content", sessionKey: "agent:content:main" },
      { name: "Belfort", role: "Sales", sessionKey: "agent:sales:main" },
      { name: "Issac", role: "Research", sessionKey: "agent:research:main" },
    ];

    for (const a of agents) {
      await ctx.db.insert("agents", {
        name: a.name,
        role: a.role,
        status: "idle",
        sessionKey: a.sessionKey,
        currentTaskId: undefined,
      });

      await ctx.db.insert("activities", {
        type: "agent_seeded",
        agentId: undefined,
        message: `Seeded agent: ${a.name} (${a.role})`,
        createdAt: now,
      });
    }

    return { ok: true, message: "Seeded 3 agents." };
  },
});
