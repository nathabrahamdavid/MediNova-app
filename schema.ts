import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  users: defineTable({
    email: v.string(),
    name: v.string(),
    gender: v.union(v.literal("male"), v.literal("female")),
    theme: v.union(v.literal("blue"), v.literal("pink")),
    progress: v.object({
      grossAnatomy: v.object({
        upperLimb: v.number(),
        lowerLimb: v.number(),
        thorax: v.number(),
        abdomen: v.number(),
        pelvisPerineumm: v.number(),
      }),
      physiology: v.object({
        muscle: v.number(),
        blood: v.number(),
        cardiovascular: v.number(),
        gastrointestinal: v.number(),
      }),
    }),
  }).index("by_email", ["email"]),

  modules: defineTable({
    category: v.union(v.literal("grossAnatomy"), v.literal("physiology")),
    subcategory: v.string(),
    title: v.string(),
    description: v.string(),
    content: v.string(),
    difficulty: v.union(v.literal("beginner"), v.literal("intermediate"), v.literal("advanced")),
    estimatedTime: v.number(), // in minutes
  }).index("by_category", ["category"]),

  quizzes: defineTable({
    moduleId: v.id("modules"),
    title: v.string(),
    questions: v.array(v.object({
      question: v.string(),
      options: v.array(v.string()),
      correctAnswer: v.number(),
      explanation: v.string(),
    })),
  }).index("by_module", ["moduleId"]),

  userQuizResults: defineTable({
    userId: v.id("users"),
    quizId: v.id("quizzes"),
    score: v.number(),
    totalQuestions: v.number(),
    completedAt: v.number(),
    answers: v.array(v.number()),
  }).index("by_user", ["userId"]).index("by_quiz", ["quizId"]),

  aiConversations: defineTable({
    userId: v.id("users"),
    moduleCategory: v.optional(v.string()),
    messages: v.array(v.object({
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
      timestamp: v.number(),
    })),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
