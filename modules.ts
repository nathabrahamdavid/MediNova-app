import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const getModulesByCategory = query({
  args: {
    category: v.union(v.literal("grossAnatomy"), v.literal("physiology")),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("modules")
      .withIndex("by_category", (q) => q.eq("category", args.category))
      .collect();
  },
});

export const getModule = query({
  args: {
    moduleId: v.id("modules"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.moduleId);
  },
});

export const seedModules = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if modules already exist
    const existingModules = await ctx.db.query("modules").take(1);
    if (existingModules.length > 0) {
      return "Modules already seeded";
    }

    // Gross Anatomy modules
    const anatomyModules = [
      {
        category: "grossAnatomy" as const,
        subcategory: "upperLimb",
        title: "Upper Limb Anatomy",
        description: "Comprehensive study of shoulder, arm, forearm, and hand anatomy including bones, muscles, nerves, and blood vessels.",
        content: "The upper limb consists of the shoulder girdle and free upper limb. Key structures include the humerus, radius, ulna, and intricate muscle groups that enable complex movements.",
        difficulty: "intermediate" as const,
        estimatedTime: 45,
      },
      {
        category: "grossAnatomy" as const,
        subcategory: "lowerLimb",
        title: "Lower Limb Anatomy",
        description: "Detailed exploration of hip, thigh, leg, and foot anatomy with emphasis on weight-bearing structures.",
        content: "The lower limb supports body weight and enables locomotion. Major components include the femur, tibia, fibula, and powerful muscle groups.",
        difficulty: "intermediate" as const,
        estimatedTime: 50,
      },
      {
        category: "grossAnatomy" as const,
        subcategory: "thorax",
        title: "Thoracic Anatomy",
        description: "Study of chest cavity including heart, lungs, and mediastinal structures.",
        content: "The thorax houses vital organs including the heart and lungs, protected by the rib cage and supported by respiratory muscles.",
        difficulty: "advanced" as const,
        estimatedTime: 60,
      },
      {
        category: "grossAnatomy" as const,
        subcategory: "abdomen",
        title: "Abdominal Anatomy",
        description: "Comprehensive review of abdominal organs, peritoneum, and posterior abdominal wall.",
        content: "The abdomen contains digestive organs, kidneys, and major blood vessels, organized within peritoneal and retroperitoneal spaces.",
        difficulty: "advanced" as const,
        estimatedTime: 55,
      },
      {
        category: "grossAnatomy" as const,
        subcategory: "pelvisPerineumm",
        title: "Pelvis & Perineum",
        description: "Detailed study of pelvic cavity, reproductive organs, and perineal structures.",
        content: "The pelvis contains reproductive and urinary organs, with the perineum forming the inferior boundary of the pelvic cavity.",
        difficulty: "advanced" as const,
        estimatedTime: 40,
      },
    ];

    // Physiology modules
    const physiologyModules = [
      {
        category: "physiology" as const,
        subcategory: "muscle",
        title: "Muscle Physiology",
        description: "Mechanisms of muscle contraction, types of muscle tissue, and neuromuscular junction.",
        content: "Muscle contraction involves actin-myosin interaction, calcium regulation, and ATP utilization across skeletal, cardiac, and smooth muscle.",
        difficulty: "intermediate" as const,
        estimatedTime: 35,
      },
      {
        category: "physiology" as const,
        subcategory: "blood",
        title: "Blood Physiology",
        description: "Blood composition, hemostasis, blood groups, and hematopoiesis.",
        content: "Blood consists of plasma and formed elements, serving transport, immune, and hemostatic functions throughout the body.",
        difficulty: "beginner" as const,
        estimatedTime: 30,
      },
      {
        category: "physiology" as const,
        subcategory: "cardiovascular",
        title: "Cardiovascular Physiology",
        description: "Heart function, cardiac cycle, blood pressure regulation, and circulation.",
        content: "The cardiovascular system pumps blood through systemic and pulmonary circuits, regulated by intrinsic and extrinsic mechanisms.",
        difficulty: "advanced" as const,
        estimatedTime: 50,
      },
      {
        category: "physiology" as const,
        subcategory: "gastrointestinal",
        title: "Gastrointestinal Physiology",
        description: "Digestive processes, GI motility, secretions, and absorption mechanisms.",
        content: "The GI system processes food through mechanical and chemical digestion, coordinated by neural and hormonal controls.",
        difficulty: "intermediate" as const,
        estimatedTime: 45,
      },
    ];

    // Insert all modules
    for (const module of [...anatomyModules, ...physiologyModules]) {
      await ctx.db.insert("modules", module);
    }

    return "Modules seeded successfully";
  },
});
