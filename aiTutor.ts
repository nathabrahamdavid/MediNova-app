import { v } from "convex/values";
import { action, mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

export const getChatHistory = query({
  args: {
    moduleCategory: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_email")
      .first();
    
    if (!user) {
      return null;
    }

    return await ctx.db
      .query("aiConversations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => 
        args.moduleCategory 
          ? q.eq(q.field("moduleCategory"), args.moduleCategory)
          : q.eq(q.field("moduleCategory"), undefined)
      )
      .first();
  },
});

export const saveChatMessage = mutation({
  args: {
    moduleCategory: v.optional(v.string()),
    role: v.union(v.literal("user"), v.literal("assistant")),
    content: v.string(),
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

    // Find existing conversation or create new one
    let conversation = await ctx.db
      .query("aiConversations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => 
        args.moduleCategory 
          ? q.eq(q.field("moduleCategory"), args.moduleCategory)
          : q.eq(q.field("moduleCategory"), undefined)
      )
      .first();

    const newMessage = {
      role: args.role,
      content: args.content,
      timestamp: Date.now(),
    };

    if (conversation) {
      const updatedMessages = [...conversation.messages, newMessage];
      await ctx.db.patch(conversation._id, { messages: updatedMessages });
      return conversation._id;
    } else {
      return await ctx.db.insert("aiConversations", {
        userId: user._id,
        moduleCategory: args.moduleCategory,
        messages: [newMessage],
      });
    }
  },
});

export const askDrEden = action({
  args: {
    question: v.string(),
    moduleCategory: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Save user message
    await ctx.runMutation(internal.aiTutor.saveChatMessage, {
      moduleCategory: args.moduleCategory,
      role: "user",
      content: args.question,
    });

    // Get context about the module if specified
    let contextPrompt = "";
    if (args.moduleCategory) {
      contextPrompt = `You are answering a question about ${args.moduleCategory}. `;
    }

    // Create Dr. Eden's response
    const systemPrompt = `${contextPrompt}You are Dr. Eden, an AI medical tutor for medical students. Your teaching approach:

1. Start with a simple, easy-to-understand explanation
2. Then provide the precise medical terminology and detailed explanation
3. Use analogies when helpful
4. Always be accurate and evidence-based
5. Encourage further learning
6. If asked about treatments or diagnoses, remind students this is for educational purposes only

Keep responses concise but comprehensive, suitable for medical students.`;

    try {
      // Use the bundled OpenAI API
      const response = await fetch(`${process.env.CONVEX_OPENAI_BASE_URL}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.CONVEX_OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4.1-nano",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: args.question },
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = data.choices[0].message.content;

      // Save AI response
      await ctx.runMutation(internal.aiTutor.saveChatMessage, {
        moduleCategory: args.moduleCategory,
        role: "assistant",
        content: aiResponse,
      });

      return aiResponse;
    } catch (error) {
      console.error("Error calling OpenAI:", error);
      
      // Fallback response
      const fallbackResponse = `I'm Dr. Eden, your AI medical tutor! I'd be happy to help explain medical concepts. 

**Simple explanation:** I can break down complex medical topics into easy-to-understand concepts first.

**Medical terminology:** Then I'll provide the precise medical terms and detailed explanations you need for your studies.

Could you please rephrase your question? I'm here to help you learn! 

*Note: This is for educational purposes only and not medical advice.*`;

      await ctx.runMutation(internal.aiTutor.saveChatMessage, {
        moduleCategory: args.moduleCategory,
        role: "assistant",
        content: fallbackResponse,
      });

      return fallbackResponse;
    }
  },
});
