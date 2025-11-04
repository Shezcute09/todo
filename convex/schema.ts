import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  todos: defineTable({
    text: v.string(),
    completed: v.boolean(),
    description: v.optional(v.string()),
    dueDate: v.optional(v.string()),
    createdAt: v.string(),
    updatedAt: v.string(),
    userId: v.string(),
    order: v.number(),
  })
    .index('by_user', ['userId'])
    .index('by_user_completed', ['userId', 'completed']),
});