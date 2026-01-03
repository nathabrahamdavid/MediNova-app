import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getQuizzesByModule = query({
  args: {
    moduleId: v.id("modules"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("quizzes")
      .withIndex("by_module", (q) => q.eq("moduleId", args.moduleId))
      .collect();
  },
});

export const getQuiz = query({
  args: {
    quizId: v.id("quizzes"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.quizId);
  },
});

export const submitQuizResult = mutation({
  args: {
    quizId: v.id("quizzes"),
    answers: v.array(v.number()),
    score: v.number(),
    totalQuestions: v.number(),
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

    return await ctx.db.insert("userQuizResults", {
      userId: user._id,
      quizId: args.quizId,
      score: args.score,
      totalQuestions: args.totalQuestions,
      completedAt: Date.now(),
      answers: args.answers,
    });
  },
});

export const getUserQuizResults = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email")
      .first();
    
    if (!user) {
      return [];
    }

    return await ctx.db
      .query("userQuizResults")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .order("desc")
      .collect();
  },
});

export const seedQuizzes = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if quizzes already exist
    const existingQuizzes = await ctx.db.query("quizzes").take(1);
    if (existingQuizzes.length > 0) {
      return "Quizzes already seeded";
    }

    // Get modules to create quizzes for
    const modules = await ctx.db.query("modules").collect();
    
    for (const module of modules) {
      let questions;
      
      if (module.category === "grossAnatomy") {
        questions = [
          {
            question: `Which bone is the longest in the ${module.subcategory}?`,
            options: ["Humerus", "Radius", "Ulna", "Femur"],
            correctAnswer: module.subcategory === "upperLimb" ? 0 : 3,
            explanation: `The ${module.subcategory === "upperLimb" ? "humerus" : "femur"} is the longest bone in the ${module.subcategory}.`,
          },
          {
            question: `What is the primary function of muscles in the ${module.subcategory}?`,
            options: ["Movement", "Protection", "Support", "All of the above"],
            correctAnswer: 3,
            explanation: "Muscles serve multiple functions including movement, protection, and structural support.",
          },
          {
            question: `Which nerve is commonly injured in ${module.subcategory} fractures?`,
            options: ["Median nerve", "Radial nerve", "Ulnar nerve", "Varies by location"],
            correctAnswer: 3,
            explanation: "Different nerves can be affected depending on the specific location and type of injury.",
          },
        ];
      } else {
        questions = [
          {
            question: `What is the primary mechanism in ${module.subcategory} physiology?`,
            options: ["Active transport", "Passive diffusion", "Facilitated transport", "Multiple mechanisms"],
            correctAnswer: 3,
            explanation: `${module.subcategory} physiology involves multiple complex mechanisms working together.`,
          },
          {
            question: `Which factor most influences ${module.subcategory} function?`,
            options: ["Temperature", "pH", "Oxygen levels", "All factors"],
            correctAnswer: 3,
            explanation: "Physiological processes are influenced by multiple environmental and internal factors.",
          },
          {
            question: `What regulates ${module.subcategory} activity?`,
            options: ["Nervous system", "Endocrine system", "Local factors", "All of the above"],
            correctAnswer: 3,
            explanation: "Physiological regulation involves nervous, endocrine, and local control mechanisms.",
          },
        ];
      }

      await ctx.db.insert("quizzes", {
        moduleId: module._id,
        title: `${module.title} Quiz`,
        questions,
      });
    }

    return "Quizzes seeded successfully";
  },
});
