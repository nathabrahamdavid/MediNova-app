import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createUserProfile = mutation({
  args: {
    name: v.string(),
    gender: v.union(v.literal("male"), v.literal("female")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const existingUser = await ctx.db.get(userId);
    if (!existingUser) {
      throw new Error("User not found");
    }

    const theme = args.gender === "male" ? "blue" : "pink";
    
    return await ctx.db.insert("users", {
      email: existingUser.email || "",
      name: args.name,
      gender: args.gender,
      theme,
      progress: {
        grossAnatomy: {
          upperLimb: 0,
          lowerLimb: 0,
          thorax: 0,
          abdomen: 0,
          pelvisPerineumm: 0,
        },
        physiology: {
          muscle: 0,
          blood: 0,
          cardiovascular: 0,
          gastrointestinal: 0,
        },
      },
    });
  },
});

export const getUserProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    return await ctx.db
      .query("users")
      .withIndex("by_email")
      .filter((q) => q.eq(q.field("email"), ""))
      .first();
  },
});

export const updateProgress = mutation({
  args: {
    category: v.union(v.literal("grossAnatomy"), v.literal("physiology")),
    subcategory: v.string(),
    progress: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email")
      .first();
    
    if (!user) {
      throw new Error("User profile not found");
    }

    const updatedProgress = { ...user.progress };
    if (args.category === "grossAnatomy") {
      updatedProgress.grossAnatomy[args.subcategory as keyof typeof updatedProgress.grossAnatomy] = args.progress;
    } else {
      updatedProgress.physiology[args.subcategory as keyof typeof updatedProgress.physiology] = args.progress;
    }

    await ctx.db.patch(user._id, { progress: updatedProgress });
  },
});
